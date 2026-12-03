---
paths: ["app/eslint-rules/**", "eslint-rules/**"]
---

# Unit tests under `eslint-rules/`

## Testing Policy

- **Required**: every local ESLint rule in `app/eslint-rules/` has one test, `app/eslint-rules/__tests__/<rule-file-name>.test.js`, with source the rule must report and source it must accept, run through ESLint's own `Linter` (`app/eslint-rules/__tests__/support/lintInMemory.js`). It has no further tests: a rule's message wording and its internal helpers are not tested.
