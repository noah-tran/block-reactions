Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Application Flow (APP-FLOW) — Block Reactions

## 1. High-Level User Flow

```mermaid
flowchart TD
    User(["User in Obsidian"]) --> Hover["Cursor/Hover on Block -> Click +"]
    User --> EditorMenu["Editor Context Menu -> Add reaction to block"]
    User --> CmdBlock["Command: Add reaction to current block"]
    User --> CmdNote["Command: Add reaction to current note"]
    User --> ExplorerCmd["Ribbon / Command: Open reactions explorer"]

    Hover --> Picker["Reaction Picker Modal (Quick Bar + Search + Optional Custom Images)"]
    EditorMenu --> Picker
    CmdBlock --> Picker
    CmdNote --> Picker

    Picker -->|"Select emoji or custom image"| AnchorCheck{"Anchor mode?"}
    AnchorCheck -->|"Block ID (default)"| EnsureId["Ensure ^br-xxxxxx on block end line"]
    AnchorCheck -->|"Never modify Markdown"| HashLine["Compute fp-xxxxxxxx fingerprint"]

    EnsureId --> UpdateStore["Update in-memory store + debounced sidecar JSON write"]
    HashLine --> UpdateStore
    UpdateStore --> RefreshViews["Refresh Live Preview, Reading View, Note Bar & Explorer"]

    PillClick["Click existing pill"] --> Mode{"Click mode?"}
    Mode -->|"Counter"| Inc["+1 (Right-click / Shift+click: -1)"]
    Mode -->|"Toggle"| Tog["Toggle 1 <-> 0"]
    Inc --> UpdateStore
    Tog --> UpdateStore

    ExplorerCmd --> Explorer["Reactions Explorer Sidebar"]
    Explorer -->|"Click result card"| Jump["Open note & scroll to block (^id or lineHint)"]
```

## 2. Views & Modals

1. **Inline Reaction Pills (Live Preview & Reading View):** Compact pill row (`[🔥 2] [💡 1] [+]`) rendered cleanly below reactable blocks without altering reading flow.
2. **Note-Level Reaction Bar:** Optional compact bar at the top or bottom of the active note (`__note__` anchor).
3. **Reaction Picker Modal (`ReactionPickerModal`):** Quick-react emoji strip, search input, `All / Emoji / Custom` filter tabs, scrollable grid of touch-friendly tiles.
4. **Reactions Explorer Sidebar (`ReactionsExplorerView`):** Search input, reaction filter chips, sort dropdown (`Most reacted` / `Most recent`), clickable block cards showing excerpt + note path + reaction summary.
5. **Plugin Settings Tab (`BlockReactionsSettingTab`):** Sections using `.setHeading()`: **Behavior**, **Appearance**, **Storage & anchoring**, **Custom images**, **Maintenance**.

## 3. Edge & Empty States

- **Empty note / non-reactable line (frontmatter or inside fenced code block):** Command shows a clear sentence-case `Notice` instead of attaching an invalid anchor.
- **Custom image folder missing or empty:** Custom tab shows a helpful message pointing to Settings; built-in Unicode emojis remain fully usable.
- **Renamed or deleted note:** Vault `rename` migrates `notes[oldPath] -> notes[newPath]`; `delete` removes `notes[path]`.
- **Orphaned entries (files deleted outside Obsidian):** Maintenance button *Clean up orphaned notes* prunes stale entries safely.
