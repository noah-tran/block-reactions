# Block Reactions

> Clickable emoji and custom-image reaction pills for Markdown blocks and notes in Obsidian (Local-first, Desktop & Mobile, MIT).

Attach interactive reaction pills (`[🔥 2] [💡 1] [+]`) to any paragraph, heading, blockquote, callout, list item, or note—synced cleanly via a vault JSON sidecar file without cluttering your prose.

## Features

- **100% local & offline:** Uses a bundled offline Unicode emoji dataset and local vault JSON storage. Zero network calls, zero telemetry, zero bundled images.
- **Live Preview & Reading View:** Interactive pills render in both CodeMirror 6 Live Preview and Reading View.
- **Counter or Toggle mode:**
  - **Counter mode (default):** Click increments (`+1`), right-click or `Shift+click` decrements/removes (ideal for progressive resonance / re-read counters).
  - **Toggle mode:** Click toggles between `1` and `0`.
- **Optional custom image folder:** Point to any vault folder (for example `_memes/`) containing PNG, JPG, GIF, or WebP files to react with crisp `16×16` custom image pills.
- **Sync-friendly storage & clean anchoring:** Stores reaction counts in a vault JSON file (`_block-reactions.json`), supports `^block-id` anchors or a **Never modify Markdown** fingerprint mode, and migrates automatically on note rename/delete.
- **Reactions explorer sidebar:** Filter reacted blocks across your vault by reaction, folder, or text, sort by count or recency, and click to jump directly to the block.
- **Desktop & Mobile (`isDesktopOnly: false`):** Touch-friendly pill targets and picker grid.

## Commands

All commands have **no default hotkeys**; bind your own in **Settings -> Hotkeys**.

| Command | Description |
| :--- | :--- |
| **Add reaction to current block** | Opens the reaction picker for the block under the editor cursor. |
| **Add reaction to current note** | Opens the reaction picker for the active note's reaction bar. |
| **Open reactions explorer** | Opens or focuses the Reactions Explorer sidebar pane. |

## Settings

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Pill click mode** | `Counter (+1 on click)` | Choose `Counter` or `Toggle (1 / 0)`. |
| **Quick-react emojis** | `🔥 💡 ❤️ ⭐ 🤔 ✅ 👀 📌` | Space/comma-separated favorites shown at the top of the picker. |
| **Note-level reaction bar** | `Bottom of note` | Show at `Top of note`, `Bottom of note`, or `Hidden`. |
| **Show quick-add button on active block** | `On` | Shows `+` on the active block in Live Preview and on hover in Reading View. |
| **Reactions file path** | `_block-reactions.json` | Vault JSON path for storing reactions across devices. |
| **Never modify Markdown files** | `Off` | Use content fingerprints instead of appending `^block-id` anchors. |
| **Custom image folder** | *(empty)* | Optional vault folder of local PNG/JPG/GIF/WebP files for custom reaction pills. |

## Development

```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

To test manually in a vault, copy `main.js`, `manifest.json`, and `styles.css` into `<your-vault>/.obsidian/plugins/block-reactions/` and enable **Block Reactions** in Community Plugins.

## Privacy & Offline Notice

Block Reactions makes **zero network requests** and stores all settings and reaction records locally inside your vault.

## License

[MIT](LICENSE)
