Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Product Requirements Document (PRD) — Block Reactions

## 1. Overview & Vision

Block Reactions is a standalone, unbranded, local-first, MIT-licensed Obsidian community plugin that brings clickable emoji and custom-image reaction pills (`[🔥 2] [💡 1] [+]`) to any Markdown heading, paragraph, callout, blockquote, list item, or note inside Obsidian.

### Core Principles
- **100% Local-first & offline:** All reaction data lives in a sync-friendly JSON sidecar file inside the vault. Zero network calls, zero telemetry, zero bundled copyrighted images.
- **Unbranded & neutral:** No third-party brand names (no Slack, Notion, Discord, GitHub) and no `"Obsidian"` in the plugin name, ID, or command names.
- **Obsidian-native:** Follows official Obsidian plugin guidelines—Vault API over raw adapter where possible, no `innerHTML`, sentence case UI, CSS variables for theming, zero default hotkeys, and full desktop + mobile parity (`isDesktopOnly: false`).

## 2. Proposed Plugin Names (3 Neutral Options)

| Option | Display Name | Plugin ID | Tagline | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **1 (Selected)** | **Block Reactions** | `block-reactions` | Attach clickable emoji and custom image reaction pills to Markdown blocks and notes locally. | Clear, concise, directly describes the core primitive. |
| **2** | **Margin Reactions** | `margin-reactions` | Lightweight reaction pills in the margin of your notes. | Implies margin-only placement; pills render inline below blocks too. |
| **3** | **Inline Reactions** | `inline-reactions` | React to blocks and notes with clickable emoji pills. | Slightly ambiguous with inline text spans vs block-level reactions. |

## 3. Problem Statement

Readers and writers in Obsidian often want a lightweight, tactile way to mark high-signal paragraphs during re-reads, track emotional resonance in journals, or leave quick reactions in shared vaults—without cluttering prose with heavy callouts, comments, or excessive highlights.

## 4. Target Users

- **Primary:** Solo PKM users using progressive resonance counters (`🔥`, `💡`, `⭐`) to surface their best ideas across re-reads, and journalers tagging daily reflections.
- **Secondary:** Small teams or multi-device users sharing vaults via Obsidian Sync, Syncthing, or Git who want non-intrusive block feedback.

## 5. v1 MVP Scope (Must-Haves)

### Block & Note Reaction Pills
- **Dual-mode rendering:** Render interactive clickable reaction pills (`[🔥 2] [💡 1] [+]`) in **both Live Preview** (CodeMirror 6 `ViewPlugin` / Widget) **and Reading View** (`MarkdownPostProcessor`).
- **Entry points:** Hover/cursor `+` trigger on reactable blocks, command *Add reaction to current block*, editor context menu *Add reaction to block*, and command *Add reaction to current note*.
- **Click modes:**
  - **Counter mode:** Click increments (`+1`), right-click or Shift+click decrements/removes.
  - **Toggle mode:** Click toggles `+1` / `-1`.
- **Note-level reaction bar:** Optional reaction bar at the top or bottom of a note (or hidden).

### Reaction Picker
- **Quick-react bar:** Configurable favorite Unicode emojis (`🔥 💡 ❤️ ⭐ 🤔 ✅ 👀 📌`).
- **Searchable offline Unicode picker:** Curated offline dataset (`~100+` emojis with keywords & categories), zero network calls.
- **Optional custom image folder:** Off by default; user points to a local vault folder (e.g., `_memes/` or `_reactions/`) containing `png`, `jpg`, `gif`, `webp` files, rendered as crisp `16×16` pill icons.

### Storage, Anchoring & Discovery
- **Sync-friendly vault sidecar JSON:** Stored at a configurable vault path (default `.block-reactions.json` or `block-reactions.json`, configurable in settings) so Obsidian Sync / Syncthing / Git sync reactions cleanly.
- **Reliable anchoring:** Default `^block-id` added cleanly on first reaction, plus an optional **Never modify Markdown** mode using content fingerprints (`fp-xxxxxxxx`).
- **Vault event migration:** Automatically migrates or cleans up reaction records on `rename` and `delete`.
- **Reactions Explorer sidebar:** Dedicated side pane to search, filter by reaction/folder, sort by count or recency, and jump directly to reacted blocks.

## 6. Non-Goals (Explicitly Out of Scope for v1)

- Cloud accounts, remote APIs, or real-time WebSocket presence.
- Multi-author attribution UI (deferred to Phase 2).
- Automatic frontmatter summary syncing for Bases/Dataview (deferred to Phase 2).
- Bundled third-party meme or sticker packs.

## 7. Success Metrics

- Adding a reaction takes `<= 2` clicks/taps.
- Smooth scrolling and typing on `1,000+`-line notes via viewport-scoped CM6 decorations and cached in-memory lookup.
- Passes `typecheck`, `eslint-plugin-obsidianmd` (`0` errors), Vitest unit tests, and `esbuild` production build cleanly.
