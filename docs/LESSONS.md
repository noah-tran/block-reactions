# Lessons Learned — Block Reactions

A running try-and-fail log recorded during development and **Stage 7 (Post-release)** so we do not repeat the same mistakes.

## Entry format

```markdown
### YYYY-MM-DD — Short title
- **What we tried:** ...
- **What happened:** ...
- **What we do now:** ...
```

---

## Entries

<!-- Add newest entries at the top -->

### 2026-12-08 — Obsidian Developer Portal automated review checks
- **What we tried:** Submitted `0.1.0` with `minAppVersion: "1.6.0"`, imperative-only `PluginSettingTab.display()`, and `vault.getFiles()` / `vault.getMarkdownFiles()` calls.
- **What happened:** Automated review flagged `Workspace.revealLeaf()` (`@since 1.7.2`) as an error under `minAppVersion: "1.6.0"`, warned that `PluginSettingTab` lacked `getSettingDefinitions()` for Obsidian 1.13+ settings search, and flagged vault-wide file enumeration as a behavior recommendation.
- **What we do now:** Keep `minAppVersion` at `1.7.2` or higher when awaiting `revealLeaf()`, provide `getSettingDefinitions()` alongside `display()` (without calling 1.13+ runtime methods like `this.update()`), and use `getAbstractFileByPath()` + `TFolder.children` instead of `getFiles()` / `getMarkdownFiles()`.
