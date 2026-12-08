Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Technical Requirements Document (TRD) — Block Reactions

## 1. Stack & Tooling

- **Language:** TypeScript (strict mode, `target: "ES2018"`).
- **Platform:** Obsidian Desktop & Mobile (`minAppVersion: "1.6.0"`, `isDesktopOnly: false`).
- **Editor Integration:** CodeMirror 6 (`@codemirror/view`, `@codemirror/state`, `editorInfoField` from `obsidian`) + `MarkdownPostProcessor`.
- **Runtime Dependencies:** `0` external runtime packages.
- **Build & Test:** `esbuild` (CJS bundle to `main.js`), `vitest` (unit tests), `eslint` + `eslint-plugin-obsidianmd` (linting).
- **License:** MIT.

## 2. Module Architecture

```text
src/
├── types.ts                    # Shared domain types & interfaces
├── core/
│   ├── emoji-data.ts           # Offline curated Unicode emoji catalog & search
│   ├── anchoring.ts            # ^block-id & fp-xxxxxxxx fingerprint anchoring, excerpt & block detection
│   ├── store.ts                # Pure ReactionStoreData CRUD, click modes, migration & explorer queries
│   ├── custom-images.ts        # Folder-scoped image indexing & slug collision handling
│   └── settings.ts             # Defaults, safe mergeSettings, quick-emoji parser
├── vault/
│   └── reaction-manager.ts     # In-memory index, debounced Vault API JSON persistence, self-write guard
├── editor/
│   ├── live-preview.ts         # CM6 ViewPlugin + WidgetType for Live Preview pills
│   └── reading-view.ts         # MarkdownPostProcessor + note-level reaction bar
├── ui/
│   ├── pill-renderer.ts        # Shared Obsidian DOM pill row renderer (no innerHTML)
│   ├── picker-modal.ts         # Searchable Unicode + custom image picker modal
│   ├── explorer-view.ts        # Reactions Explorer ItemView sidebar
│   └── settings-tab.ts         # PluginSettingTab using .setHeading()
└── main.ts                     # Plugin lifecycle, commands, menus, vault event listeners
```

## 3. Data Schemas

### `ReactionStoreData` (Sidecar JSON)
```json
{
  "version": 1,
  "notes": {
    "path/to/note.md": {
      "__note__": {
        "reactions": {
          "emoji:🔥": { "count": 1, "updatedAt": 1765200000000 }
        },
        "excerpt": "Note title",
        "lineHint": 0,
        "updatedAt": 1765200000000
      },
      "br-a1b2c3": {
        "reactions": {
          "emoji:💡": { "count": 3, "updatedAt": 1765200005000 },
          "custom:doge": { "count": 1, "updatedAt": 1765200008000 }
        },
        "excerpt": "Key insight paragraph...",
        "lineHint": 14,
        "updatedAt": 1765200008000
      }
    }
  }
}
```

### `BlockReactionsSettings`
- `clickMode`: `"counter" | "toggle"` (default `"counter"`)
- `noteBarPosition`: `"top" | "bottom" | "hidden"` (default `"bottom"`)
- `quickEmojis`: `string[]` (default `["🔥", "💡", "❤️", "⭐", "🤔", "✅", "👀", "📌"]`)
- `sidecarPath`: `string` (default `"_block-reactions.json"`)
- `neverModifyMarkdown`: `boolean` (default `false`)
- `customImageFolder`: `string` (default `""`)
- `showHoverAddButton`: `boolean` (default `true`)

## 4. Persistence & Sync Safety

- Sidecar writes are debounced (`300ms`) and serialized cleanly via Vault API (`app.vault.create` / `app.vault.modify`).
- A `lastWrittenJson` self-write guard prevents re-parsing our own sidecar write when `vault.on("modify")` fires.
- External sync updates (e.g. Obsidian Sync / Syncthing updating the sidecar file) trigger `reloadFromVault()` and refresh all open views.

## 5. Obsidian Developer Policy Compliance

| Requirement | Implementation |
| :--- | :--- |
| Zero network calls | Bundled offline emoji dataset; custom images loaded locally via `app.vault.getResourcePath()`. |
| No `innerHTML` | Built exclusively with Obsidian `createDiv`, `createEl`, `createSpan`, `setText`. |
| Vault API over adapter | Uses `app.vault.read`, `app.vault.modify`, `app.vault.create`, `normalizePath`. |
| Sentence case UI | All commands, headings, settings, and notices use sentence case. |
| No default hotkeys | Commands register without `hotkeys`. |
| Mobile parity | `isDesktopOnly: false`; touch-friendly pill & picker controls. |

## 6. Phase 2 Design (Not Built in MVP)

1. **Multi-author attribution:** Optional local author handle setting; store per-author sets alongside counts and display contributors on pill hover.
2. **Frontmatter summary sync:** On-demand command to write top reactions or total count into note frontmatter for Obsidian Bases / Dataview queries.
3. **Keyboard quick-react chord:** Dedicated quick-react palette cycling recent emojis without opening the full modal.
