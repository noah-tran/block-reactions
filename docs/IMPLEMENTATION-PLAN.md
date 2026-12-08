Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Implementation Plan — Block Reactions

## Milestones

### M0: Scaffold & Toolchain
- Configure `package.json`, `manifest.json`, `versions.json`, `tsconfig.json`, `esbuild.config.mjs`, `vitest.config.ts`, `eslint.config.mjs`.
- Install devDependencies with `npm.cmd install`.
- **Acceptance:** `npm.cmd install` succeeds with 0 errors.

### M1: Pure Core Logic (`src/types.ts`, `src/core/*`)
- Implement offline emoji catalog, block anchoring (`^block-id` + `fp-xxxxxxxx` fingerprint), excerpt extraction, store CRUD/migration/querying, custom image folder indexing, and defensive settings loader.
- **Acceptance:** Zero Obsidian imports in `src/core/*`.

### M2: Vault Manager & Shared UI (`src/vault/*`, `src/ui/*`)
- Implement `ReactionManager` with debounced sidecar JSON persistence, self-write guard, and rename/delete handlers.
- Implement `pill-renderer.ts`, `ReactionPickerModal`, `ReactionsExplorerView`, and `BlockReactionsSettingTab`.
- **Acceptance:** Zero `innerHTML`, sentence case UI, CSS variables only.

### M3: Live Preview, Reading View & Plugin Entry (`src/editor/*`, `src/main.ts`, `styles.css`)
- Implement CM6 `ViewPlugin` + `WidgetType` for Live Preview.
- Implement `MarkdownPostProcessor` + note-level reaction bar for Reading View.
- Wire commands, `editor-menu`, ribbon icon, and vault event listeners in `src/main.ts`.
- **Acceptance:** `npm.cmd run build` produces `main.js` cleanly.

### M4: Tests, Lint, Docs & Push
- Add Vitest suites in `tests/` (`anchoring.test.ts`, `store.test.ts`, `custom-images.test.ts`, `settings.test.ts`).
- Run `typecheck`, `lint`, `test`, and `build` — all must exit 0.
- Update `README.md` and `CHANGELOG.md`, commit in logical steps, and push `feat/mvp-block-reactions`.
