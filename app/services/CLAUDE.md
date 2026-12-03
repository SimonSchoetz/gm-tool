# Services

Business logic layer. Services compose DB calls, apply business rules, and throw typed domain errors. They have no React dependencies and no UI logic.

## Conventions

- A service with a single corresponding `@db/<domain>` module is named for that domain's singular directory plus `Service`: `adventureService.ts` (`@db/adventure`), `sessionService.ts` (`@db/session`), `baseEntityService.ts` (`@db/base-entity`). A service spanning multiple domains or wrapping no domain module (e.g. connectivity/sync infrastructure) is named for its feature instead, with no singular/plural constraint.
- Import DB layer via `@db/<domain>` namespace imports: `import * as sessionDb from '@db/session'`
- Import domain errors via `@domain` or `@domain/<subdomain>`: `import { sessionCreateError } from '@domain'`
- Import sibling services via `@services/<file>`: `import * as imageService from '@services/imageService'`
- Every exported function wraps its DB call(s) in try/catch and throws a typed domain error — never re-throws raw DB errors to callers
- No fallback defaults for nullable or DB-defaulted columns. A nullable column's correct value when not provided is NULL. Never supply `?? 'fallback'` for a column the DB schema defines as nullable.
- The service function that creates an entity with mandatory initialization is the single exported entry point — no separately-callable initialization function that can bypass the contract.
- **Never replicate a DB default value at a call site.** When a column has a SQL `DEFAULT`, omit the field — the database supplies the value. There is no shared, auto-generated create schema (see `app/db/CLAUDE.md`) — every domain's `db/<domain>/create.ts` declares its own ad hoc typed object literal for `buildCreateQuery`. When a `NOT NULL DEFAULT x` column appears non-optional at a service call site, the fix is in that domain's `create.ts`: its inline object type must not require the defaulted column — never patch the call site by supplying the default value manually.
  - ❌ BAD: `active_view: 'prep'` in a service `create` call because `db/session/create.ts`'s inline type requires the field
  - ✅ GOOD: omit `active_view` entirely from the service call; fix `db/session/create.ts`'s inline `buildCreateQuery` type to exclude `active_view` so the SQL `DEFAULT` fires
- **Extract coordinated multi-step operations to a service function when second-step failure would leave first-step effects in an inconsistent state.** A component must not orchestrate two service calls in sequence when the failure of the second would leave the first's effect dangling. The canonical case: deleting a stored asset (image, file) and then updating the entity FK to null — if the FK update fails, the asset is gone but the entity still references it. The **owning service is the entity whose FK column is being updated** — `baseEntityService` when a base entity's `image_id` is being nulled, `adventureService` when `adventure.image_id` is being nulled. The rule fires on the failure-inconsistency condition, not on call count alone — two independent service calls that leave no inconsistent state if one fails may remain in the component.
  - ✅ GOOD: `baseEntityService.removeBaseEntityImage(entityType, baseEntityId)` — the base-entity service owns image lifecycle for every entity type; component calls one mutation
  - ❌ BAD: component calls `deleteImage(baseEntity.image_id)` then `updateBaseEntity({ image_id: null })` — service layer gap exposed at the component

## Testing

A service test of the function's own branching or composition mocks the `@db/<domain>` modules it calls. This departs from the real-collaborator clause of the shared rules file's Writing Tests rule beginning "A test earns its place by the regression it catches": the SQL those modules run is tested against a real database under `db/`. Wiring that test — the `vi.hoisted` spies and the `vi.mock` factory for the mocked `@db/<domain>` modules — is in `.claude/rules/services-unit-tests.md`, which loads when a `__tests__/` path under `services/` is read; before writing the first test in a test file you have not opened, read it directly — nothing has loaded it yet.

A service flow whose result depends on what the database actually stores — a multi-step write, sync between devices, anything a second device or a later read must agree with — also gets one test that runs the real service code against the real in-memory database (`openTestDatabase`) and asserts the end state, with only the host boundary (e.g. `invoke` from `@tauri-apps/api/core`) replaced. A flow already covered by such a test needs no second one. The example is `app/services/__tests__/syncService.convergence.test.ts`, whose wiring is in `.claude/rules/services-unit-tests.md`. Importing `openTestDatabase` from `app/db/__tests__/support/sqlite-test-database.ts` into a services test is an exception to the shared Writing Tests rule "Shared test infrastructure is code", whose last sentence bars a layer's tests from importing another layer's test support: a second copy of the stand-in would break that bullet's first half. The exception covers that module only.

## What Does NOT Belong Here

- React hooks, context, or any import from `react`
- UI formatting or display logic
- Fallback defaults for nullable columns (those belong in the DB layer or SQL schema)
