# Project Brief — Block Reactions

You're building a new standalone Obsidian community plugin. Think of it as clickable Slack/Notion-style emoji and custom-image reaction pills (`[🔥 2] [💡 1] [+]`) attached to any Markdown heading, paragraph, callout, or note inside Obsidian. Keep it unbranded and local-first, and license it MIT.

## Goal

Users attach interactive, clickable reaction pills to any block or note—either for solo PKM (marking high-signal passages on re-reads without cluttering Markdown text) or shared vaults—and browse reacted blocks across the vault from a dedicated sidebar.

## Process (follow the `prj-template` lifecycle)

1. Read `docs/00-START-HERE.md` and `AGENTS.md` first.
2. Complete these docs before writing application code:
   - `docs/PRD.md`
   - `docs/APP-FLOW.md`
   - `docs/TRD.md`
   - `docs/IMPLEMENTATION-PLAN.md`
   - `docs/TESTING-GUIDE.md`
   - Update `AGENTS.md` with repo-specific build/test/lint rules.
3. In `docs/PRD.md`, propose **3 neutral plugin names** (working name: **Block Reactions** / `block-reactions`). No brand names (no Slack, Notion, GitHub, Discord) and do not include `"Obsidian"` in the plugin name or ID.
4. **STOP** after the docs are ready and wait for user approval before writing any application code or package scaffolding.

## MVP Scope (local-only, zero network)

### Block & Note Reaction Pills
- **Trigger:** Hover/focus on a Markdown block (paragraph, heading, callout, blockquote, list item) or run command *Add reaction to current block* -> quick add trigger (`+`) opens the reaction picker (mobile-friendly tap and command support).
- **Dual-mode rendering:** Render compact clickable reaction pills (`[🔥 2] [💡 1] [+]`) in **both Live Preview** (CodeMirror 6 `ViewPlugin` / Widget) **and Reading View** (`MarkdownPostProcessor`).
- **Configurable click behavior:**
  - **Counter mode:** Click increments count (ideal for solo progressive resonance / re-read counters); right-click or long-press decrements/removes.
  - **Toggle mode:** Click toggles `+1` / `-1`.
- **Note-level reaction bar:** Optional reaction bar at the top or bottom of a note (toggleable in settings).

### Reaction Picker
- **Quick-react bar:** Curated, user-configurable default emojis (e.g. `🔥 💡 ❤️ ⭐ 🤔 ✅ 👀 📌`).
- **Searchable Unicode picker:** Lightweight bundled offline emoji dataset, zero network calls.
- **Optional local custom image folder:** Off by default; user sets a vault folder (e.g. `_memes/` or `_reactions/`) supporting `png`, `jpg`, `gif`, `webp`. Allows users who already keep a local sticker/meme folder (e.g. alongside `meme-shortcodes`) to react with custom images rendered as crisp inline pill icons.

### Clean Storage & Anchoring (key TRD design)
- **Sync-friendly sidecar JSON:** Store reaction data in a configurable vault JSON file so Obsidian Sync, Syncthing, and Git sync reactions cleanly across devices without bloating Markdown files.
- **Reliable block anchoring:** Support `^block-id` anchoring added cleanly on first reaction, plus an optional non-invasive mode (heading + content fingerprint) if the user prefers never modifying note text.
- **Incremental vault listeners:** Listen to `rename` and `delete` vault events to keep reaction targets migrated and orphan-free.

### Discovery — Reactions Explorer Sidebar
- Side pane listing all reacted blocks across the vault.
- Filter by reaction, folder, or tag; sort by reaction count or recency.
- Click any entry to jump directly to the block in the note.

### Performance & Mobile
- Cached in-memory index with incremental updates; stays smooth on 1,000+-line notes and large vaults.
- Lazy-load custom image thumbnails inside pills and picker.
- Touch-friendly pill targets on mobile, `isDesktopOnly: false`.

## Phase 2 (design in `docs/TRD.md`, don't build yet)

- Multi-author attribution for shared vaults (configurable local author handle; hover pill shows who reacted).
- Optional on-demand summary sync to note frontmatter (for Obsidian Bases / Dataview queries).
- Keyboard-first quick-react chord.

## Hard Constraints

- **Zero network calls in MVP.** Do not bundle any copyrighted images; users provide their own custom image folder if enabled.
- **Follow Obsidian developer policies & plugin guidelines:**
  - Use the Vault API rather than the raw adapter where possible.
  - No `innerHTML` (use Obsidian DOM helpers `createEl`, `createDiv`, `setText`).
  - Sentence case in all UI copy and command names.
  - Theme via Obsidian CSS variables.
  - Zero default hotkeys.
  - `isDesktopOnly: false`, and verify mobile behavior.
  - TypeScript + official `obsidian-sample-plugin` esbuild setup, no heavy UI frameworks.
  - License: MIT.

## Testing

- **Unit tests (Vitest):** Block anchoring & resolution, counter vs toggle state transitions, sidecar JSON persistence & rename/delete migration, custom image folder scanning, and Reactions Explorer filtering/sorting.
- **Manual checklist in `docs/TESTING-GUIDE.md`:** Desktop + Mobile, Live Preview + Reading View, light/dark themes, long notes (1,000+ lines), note rename/move, and custom image folder reactions.
- Document all commands and settings in `README.md`.

## Git

- Work on a feature branch (or continue from `feat/initial-template` / create a dedicated `feat/...` branch).
- Commit in logical steps and push the branch when done.
- Do not open a Pull Request.
