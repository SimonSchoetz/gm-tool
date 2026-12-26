# CLAUDE.md - Rust Backend (Tauri)

This file provides guidance for working with the Rust backend code in the GM-Tool Tauri application.

## Structure

```text
src-tauri/src/
├── main.rs             # Entry point
├── lib.rs              # Main library with app setup
├── connectivity/        # Networking core — one file per concern
│   ├── mod.rs           # Shared state (ConnectivityState/ConnectivityData), event/payload types
│   ├── identity.rs       # Device secret-key persistence
│   ├── pairing.rs        # Pairing-mode session lifecycle
│   └── connections.rs    # Main-connection lifecycle
└── commands/           # Tauri commands, grouped by feature — one file per command; `mod.rs` re-exports the full list
    ├── mod.rs          # Re-exports every command for registration
    ├── app_files.rs    # App data directory and file id check, shared by the file commands
    ├── audio/
    ├── images/
    ├── updater/
    ├── database_backup/  # Backup file names and pruning for the copy taken before migrations — see Database Backup Commands below
    └── connectivity/     # Thin wrappers delegating to `connectivity/` — see Connectivity Commands below
```

## Code Organization

### Commands Structure

- **One file per command** - Each Tauri command lives in its own file
- **Grouped by feature** - Related commands are grouped in subdirectories (e.g., `images/`)
- **Module files** - Each directory has a `mod.rs` that re-exports its commands
- **Flat exports** - The top-level `commands/mod.rs` re-exports all commands for easy registration
- **Connectivity is layered** — `commands/connectivity/` files are thin wrappers with no logic of their own; each delegates directly to the corresponding function in `connectivity/` (e.g. `commands::connectivity::send_message` calls `connectivity::send_envelope`). `connectivity/` owns all networking state and logic; `commands/connectivity/` only adapts it to the `#[tauri::command]` boundary.

### State Management

When a command needs to persist data for use by a subsequent command, use a shared app state type registered in `lib.rs` via `.manage()` and accessed in commands via `State<'_, T>`.

The canonical pattern is `Mutex<Option<PendingInstall>>` (defined in `commands/updater/pending_install.rs`): the first command acquires the lock and writes `Some(data)`; the second command takes the value out (`take()`) and returns `None` as the new state. Register the type alias as the managed state in `lib.rs`:

```rust
.manage(PendingInstallState::new(None))
```

Only the type alias (`PendingInstallState`) is re-exported from the module barrel — the inner struct (`PendingInstall`) stays private to the module.

### Adding New Commands

1. **Create a new file** in the appropriate subdirectory:

   ```rust
   // src-tauri/src/commands/images/my_command.rs
   use tauri::Manager;

   #[tauri::command]
   pub async fn my_command(app_handle: tauri::AppHandle) -> Result<(), String> {
       // Implementation
       Ok(())
   }
   ```

2. **Add to module file**:

   ```rust
   // src-tauri/src/commands/images/mod.rs
   mod my_command;
   pub use my_command::my_command;
   ```

3. **Export from commands**:

   ```rust
   // src-tauri/src/commands/mod.rs
   pub use images::my_command;
   ```

4. **Register in lib.rs**:

   ```rust
   .invoke_handler(tauri::generate_handler![
       commands::my_command,
       // ... other commands
   ])
   ```

## Coding Conventions

### Error Handling

- Use `Result<T, String>` for command return types
- Return descriptive error messages
- Use `.map_err()` to convert errors to strings

### Documentation

- Use `///` for documentation

### Naming

- Use snake_case for functions and variables
- Use descriptive names that match the frontend API
- Command names should be action-oriented (e.g., `save_image`, `delete_image`)
- A command declares its arguments in Rust's snake_case, but `#[tauri::command]` reads an argument from the `invoke` payload under its name in lowerCamelCase, so a TypeScript caller passes `prepare_database_backup`'s `database_file` and `ledger_head` as `invoke('prepare_database_backup', { databaseFile, ledgerHead })` (`app/db/database-backup.ts`). Only the argument name is converted: the fields of a struct argument follow the struct's own serde attributes, which is why `TrustedPeer` carries `#[serde(rename_all = "camelCase")]` for `init_connectivity`'s `trusted_peers`. Both facts are recorded in `.claude/knowledge/tauri.md`, the entry beginning "A `#[tauri::command]` argument is read".

## Common Patterns

### Accessing App Data Directory

A command resolves the app data directory through `commands::app_files::app_data_dir` and checks a caller-supplied file id with `commands::app_files::is_valid_file_id`.

Code that reaches the database file resolves the app config directory instead, where tauri-plugin-sql opens it, through `commands::database_backup::database_dir`.

### File Operations

```rust
use std::fs;

// Create directory
fs::create_dir_all(&path)
    .map_err(|e| format!("Failed to create directory: {}", e))?;

// Copy file
fs::copy(&source, &destination)
    .map_err(|e| format!("Failed to copy file: {}", e))?;

// Delete file (with graceful handling)
match fs::remove_file(&path) {
    Ok(()) => Ok(()),
    Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
    Err(e) => Err(format!("Failed to delete file: {}", e)),
}
```

### Path Construction

```rust
use std::path::PathBuf;

let path = app_data_dir
    .join("subdirectory")
    .join(format!("{}.{}", id, extension));
```

## Commands

Read a command's arguments, return value and errors from its source under `commands/`; this file states only what holds across commands and gets no per-command entry.

## File Commands

The image and audio commands keep each file as `images/{id}.{extension}` or `audio/{id}.{extension}` in the app data directory.

## Updater Commands

The updater uses a two-phase flow: `download_update` fetches and stores the binary in `PendingInstallState`; `install_and_relaunch` consumes it and restarts the app. Both commands require `PendingInstallState` to be registered in `lib.rs` via `.manage(PendingInstallState::new(None))`.

## Database Backup Commands

Before pending migrations run, `backupDatabase` (`app/db/database-backup.ts`) copies the database with `VACUUM INTO` through tauri-plugin-sql, calling `prepare_database_backup`, `finish_database_backup` and `prune_database_backups` in order; they own the backup file names and the pruning, which need filesystem access the webview lacks. Each takes `database_file: String`, a bare file name (ASCII letters, digits, `_`, `-`, `.`, no leading `.`), and `ledger_head: String`, the highest migration id in the `_migrations` ledger (digits fitting a `u64`), returns `Err` for any other value, and works in the directory `database_dir` returns (see Common Patterns). A finished backup is named `<database_file>.bak-<ledger_head>`. The frontend logs a failed prune and runs the migrations anyway.

## Connectivity Commands

Connectivity commands adapt `connectivity/` (the networking core — see Structure above) to the `#[tauri::command]` boundary; each command is a thin delegation with no logic of its own. All connectivity commands take `state: State<'_, ConnectivityState>`, where `ConnectivityState = Arc<Mutex<ConnectivityData>>` is registered in `lib.rs` via `.manage(ConnectivityState::default())`.

## Testing

A Rust test is a `#[cfg(test)]` module colocated with the code it tests. Frame parsing, key encoding, id validation at the peer trust boundary and pairing verdict handling carry the sync's data and its security, so each keeps its tests. Networking glue (`connectivity/` state and I/O, `commands/connectivity/` wrappers) is not unit-tested; see Structure and Connectivity Commands above for the logic/I/O boundary. Filesystem logic takes its directory as a parameter, as `prepare_in(dir, …)` does for `prepare_database_backup`, and is unit-tested against a real directory: `commands::database_backup::test_dir::TestDir` creates a fresh one under the system temp directory and deletes it when dropped. An image command validates its arguments in its own body, before it resolves the directory and calls its `_in` function; a change to an image command keeps that order. No unit test reaches a split command's body, because `tauri::test::mock_app()` cannot produce the `Wry` runtime's handle a `#[tauri::command]` taking `tauri::AppHandle` receives (`.claude/knowledge/tauri.md`), so its mutants are accepted in `scripts/mutation-accepted-rust.json`.

## Dependencies

Every dependency's purpose is documented inline in `Cargo.toml` as a trailing `# <purpose>` comment on its own line — not duplicated here, since a hand-maintained copy of the list drifts the moment a dependency is added or removed without a matching CLAUDE.md edit. When adding a new dependency, add its purpose comment in the same commit. Read `Cargo.toml` directly for the current list.

## Third-Party Libraries

For **Rust crates** (dependencies in `Cargo.toml`), the lookup procedure is:

1. Check the installed version in `Cargo.toml` (or `Cargo.lock` for the resolved version when a range is specified)
2. Fetch docs.rs for that exact version — confirm the version segment in the URL matches before treating anything on the page as authoritative
3. If documentation is ambiguous or unavailable, ask before proceeding

To inspect what a crate exports or how a specific API is shaped, read its source directly from the local Cargo registry (`~/.cargo/registry/src/*/<crate>-<version>/`, where `*` is the registry's index directory, e.g. `index.crates.io-<hash>`, and `<crate>-<version>` is resolved from `Cargo.lock`) — version-exact by construction with no manual version-matching step, unlike docs.rs. Prefer local source over docs.rs for any concrete signature question (a function's parameters, a type's fields, a trait's methods); reserve docs.rs for narrative usage guidance the source itself doesn't cover.

For **Tauri configuration values** (`tauri.conf.json` and related config files): locate the `$schema` field (e.g. `"$schema": "https://schema.tauri.app/config/2"`), fetch the JSON schema at that URL, and read the accepted enum strings directly from the schema — never infer them from prose documentation, which may use colloquial language that does not match the schema's declared values.
