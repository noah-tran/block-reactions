Status: Approved
Owner: noah-tran
Approved by / date: noah-tran / 2026-12-08
Last updated: 2026-12-08

# Testing Guide — Block Reactions

## 1. Automated Tests (Vitest)

```powershell
npm.cmd run test
```

### Covered Modules
- `tests/anchoring.test.ts`: `extractBlockId`, `appendBlockIdToLine`, `generateBlockId` collision avoidance, `computeContentFingerprint`, `extractExcerpt`, `isReactableLine`, `findBlockEndLine`.
- `tests/store.test.ts`: `parseStoreJson` / `serializeStoreJson` resilience, `applyReactionClick` (`counter` vs `toggle`), `decrementOrRemoveReaction` pruning, `migrateNotePath`, `removeNoteReactions`, `queryReactedBlocks` filtering & sorting.
- `tests/custom-images.test.ts`: `slugifyImageShortcode`, `buildCustomImageIndex` folder scoping, extension filtering, `-2`/`-3` collision resolution.
- `tests/settings.test.ts`: `mergeSettings` defensive clamping & defaults, `parseQuickEmojisInput`.

## 2. Static Checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

## 3. Manual QA Checklist

### Desktop (Windows / macOS / Linux)
- [ ] In **Live Preview**, place cursor on a paragraph, heading, blockquote, or callout -> click `+` or run **Add reaction to current block** -> pick emoji -> pill renders cleanly below block and `^br-...` ID is appended (when *Never modify Markdown* is off).
- [ ] Switch to **Reading View** -> verify the exact same reaction pills render and remain clickable.
- [ ] Test **Counter mode** (click increments, right-click or Shift+click decrements/removes) and **Toggle mode** (click toggles 1 <-> 0).
- [ ] Test **Never modify Markdown** mode -> verify no `^block-id` is written to the `.md` file and reactions still render via fingerprint.
- [ ] Test **Note-level reaction bar** in `top`, `bottom`, and `hidden` positions.
- [ ] Configure **Custom image folder** (e.g. `_memes/`) with PNG/GIF/WebP files -> react with a custom image and verify crisp `16×16` pill icon.
- [ ] Open **Reactions explorer** sidebar -> filter by reaction/folder/text, sort by count/recency, click an entry to jump to the block.
- [ ] Rename and delete a reacted note -> verify sidecar JSON migrates/cleans up automatically.
- [ ] Test a `1,000+`-line note -> verify smooth scrolling and typing.
- [ ] Verify both **Light** and **Dark** themes.

### Mobile (iOS / Android)
- [ ] Tap `+` or run **Add reaction to current block** -> picker modal opens cleanly and tiles are easy to tap.
- [ ] Tap reaction pills in Live Preview and Reading View -> counts update smoothly without layout jitter.
- [ ] Open **Reactions explorer** in mobile side drawer -> tap entry to jump to note.
