# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-08

### Added
- Complete `prj-template` lifecycle documentation (`PRD.md`, `APP-FLOW.md`, `TRD.md`, `IMPLEMENTATION-PLAN.md`, `TESTING-GUIDE.md`, `AGENTS.md`).
- Pure core modules (`src/core/*`) for offline emoji search, `^block-id` and `fp-xxxxxxxx` anchoring, store CRUD/migration/explorer queries, custom image folder indexing, and settings.
- Vault `ReactionManager` (`src/vault/reaction-manager.ts`) with debounced JSON sidecar persistence and self-write guard.
- Live Preview CM6 `ViewPlugin` (`src/editor/live-preview.ts`), Reading View `MarkdownPostProcessor` + note-level reaction bar (`src/editor/reading-view.ts`), `ReactionPickerModal`, `ReactionsExplorerView`, and `BlockReactionsSettingTab`.
- Vitest unit test suites for anchoring, store, custom images, and settings (`tests/`).
- Standard Obsidian `version-bump.mjs` and GitHub Actions CI + release workflows.
