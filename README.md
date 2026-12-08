# Block Reactions

[![GitHub release](https://img.shields.io/github/v/release/noah-tran/block-reactions)](https://github.com/noah-tran/block-reactions/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Platform: Desktop & Mobile](https://img.shields.io/badge/Platform-Desktop%20%26%20Mobile-purple)

An unbranded, local-first Obsidian community plugin for attaching clickable emoji and custom-image reaction pills (`[🔥 2] [💡 1] [+]`) to Markdown blocks and notes—on both Desktop and Mobile (`minAppVersion: 1.7.2`).

## Features

- **100% local & offline:** Uses a bundled offline Unicode emoji dataset and local vault JSON storage. Zero network calls, zero telemetry, and zero bundled copyrighted images.
- **Live Preview & Reading View:** Interactive pills render in both CodeMirror 6 Live Preview and Reading View.
- **Counter or Toggle mode:**
  - **Counter mode (default):** Click increments (`+1`), right-click or `Shift+click` decrements/removes (ideal for progressive resonance / re-read counters).
  - **Toggle mode:** Click toggles between `1` and `0`.
- **Optional custom image folder:** Point to any vault folder (for example `_memes/`) containing PNG, JPG, GIF, or WebP files to react with crisp `16×16` custom image pills.
- **Sync-friendly storage & clean anchoring:** Stores reaction counts in a vault JSON file (`_block-reactions.json`), supports `^block-id` anchors or a **Never modify Markdown** fingerprint mode, and migrates automatically on note rename/delete.
- **Reactions Explorer sidebar:** Filter reacted blocks across your vault by reaction, folder, or text, sort by count or recency, and click to jump directly to the block.
- **Desktop & Mobile (`isDesktopOnly: false`):** Touch-friendly pill targets and picker grid.

---

## Installation

### Community Plugins (after listing approval)
1. Open **Settings → Community plugins** in Obsidian.
2. Search for **Block Reactions**, then click **Install** and **Enable**.

### Using BRAT (beta / pre-listing)
1. Install the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin.
2. Click **Add Beta plugin** and enter `noah-tran/block-reactions`.
3. Enable **Block Reactions** in **Settings → Community plugins**.

### Manual installation
1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest GitHub Release](https://github.com/noah-tran/block-reactions/releases/latest).
2. Create `<YourVault>/.obsidian/plugins/block-reactions/` and copy those three files into it.
3. Reload Obsidian and enable **Block Reactions** in **Settings → Community plugins**.

---

## Quick start

1. Place your cursor on any paragraph, heading, blockquote, callout, or list item and click `+` (or run **Add reaction to current block**).
2. Pick an emoji from the quick bar or search the catalog (or pick from your custom image folder if configured).
3. Click any pill to react again; right-click or `Shift+click` to decrement or remove. Open **Reactions explorer** from the ribbon icon to browse all reacted blocks across your vault.

---

## Commands

No default hotkeys are shipped. You can bind your own hotkeys in **Settings → Hotkeys**:

| Command | Description |
| :--- | :--- |
| **Add reaction to current block** | Opens the reaction picker for the block under the editor cursor. |
| **Add reaction to current note** | Opens the reaction picker for the active note's reaction bar. |
| **Open reactions explorer** | Opens or focuses the Reactions Explorer sidebar pane. |

---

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

---

## Privacy & network usage

This release makes **zero network requests**, collects zero telemetry, and stores all settings and reaction records locally inside your Obsidian vault.

---

## Development & testing

```bash
npm install
npm test
npm run lint
npm run build
```

> **Windows PowerShell note:** If `npm.ps1` is blocked by execution policy, use `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build`.

---

## License

Copyright (c) 2026 [noah-tran](https://github.com/noah-tran)

Licensed under the [MIT License](LICENSE).
