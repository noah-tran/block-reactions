import { MarkdownView, type MarkdownPostProcessorContext } from "obsidian";
import {
	NOTE_ANCHOR_ID,
	computeContentFingerprint,
	extractBlockId,
	extractExcerpt,
} from "../core/anchoring";
import type BlockReactionsPlugin from "../main";
import { renderReactionPills } from "../ui/pill-renderer";

const REACTABLE_SELECTORS = "p, h1, h2, h3, h4, h5, h6, blockquote, .callout, li";

export function registerReadingViewProcessor(
	plugin: BlockReactionsPlugin,
): void {
	plugin.registerMarkdownPostProcessor(
		(el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
			const notePath = ctx.sourcePath;
			if (!notePath) {
				return;
			}

			const blocks = el.querySelectorAll<HTMLElement>(REACTABLE_SELECTORS);
			blocks.forEach((blockEl) => {
				if (blockEl.closest("pre, code, .br-pill-row")) {
					return;
				}
				if (blockEl.parentElement?.closest("blockquote, .callout, li")) {
					return;
				}

				const section = ctx.getSectionInfo(blockEl);
				const noteReactions = plugin.manager.getNoteReactions(notePath);
				const textContent = blockEl.textContent?.trim() ?? "";
				if (!textContent) {
					return;
				}

				let anchorId: string | null = null;
				let lineHint = section ? section.lineStart : 0;

				if (section) {
					const lines = section.text.split(/\r?\n/);
					for (
						let i = section.lineStart;
						i <= Math.min(section.lineEnd, lines.length - 1);
						i += 1
					) {
						const lineId = extractBlockId(lines[i]);
						if (lineId) {
							anchorId = lineId;
							lineHint = i;
							break;
						}
					}
					if (!anchorId && noteReactions) {
						for (
							let i = section.lineStart;
							i <= Math.min(section.lineEnd, lines.length - 1);
							i += 1
						) {
							const fp = computeContentFingerprint(lines[i]);
							if (noteReactions[fp]) {
								anchorId = fp;
								lineHint = i;
								break;
							}
						}
					}
					if (!anchorId) {
						const targetIdx = Math.min(section.lineEnd, lines.length - 1);
						anchorId = computeContentFingerprint(lines[targetIdx] ?? textContent);
						lineHint = targetIdx;
					}
				} else {
					anchorId = computeContentFingerprint(textContent);
				}

				const reactions = plugin.manager.getBlockReactions(notePath, anchorId);
				const showHover = plugin.settings.showHoverAddButton;
				if (reactions.length === 0 && !showHover) {
					return;
				}

				blockEl.addClass("br-reading-block");
				const rowEl = blockEl.createDiv({
					cls:
						reactions.length === 0
							? "br-pill-row br-pill-row-rv br-pill-row-hover-only"
							: "br-pill-row br-pill-row-rv",
				});

				const excerpt = extractExcerpt(textContent);
				const resolvedAnchor = anchorId;

				const redraw = () => {
					const current = plugin.manager.getBlockReactions(
						notePath,
						resolvedAnchor,
					);
					rowEl.toggleClass("br-pill-row-hover-only", current.length === 0);
					renderReactionPills(rowEl, {
						reactions: current,
						manager: plugin.manager,
						showAddButton: plugin.settings.showHoverAddButton,
						addButtonAlwaysVisible: current.length === 0,
						onPillClick: (key) => {
							plugin.manager.clickReaction(
								notePath,
								resolvedAnchor,
								key,
								excerpt,
								lineHint,
							);
							redraw();
						},
						onPillDecrement: (key) => {
							plugin.manager.decrementReaction(
								notePath,
								resolvedAnchor,
								key,
							);
							redraw();
						},
						onAddClick: () => {
							void plugin.openPickerForLine(notePath, lineHint, resolvedAnchor, excerpt);
						},
					});
				};

				redraw();
			});
		},
	);
}

export function refreshNoteLevelBars(plugin: BlockReactionsPlugin): void {
	const leaves = plugin.app.workspace.getLeavesOfType("markdown");
	for (const leaf of leaves) {
		if (!(leaf.view instanceof MarkdownView)) {
			continue;
		}
		const view = leaf.view;
		const file = view.file;
		const existingBars = view.contentEl.querySelectorAll(".br-note-bar");
		existingBars.forEach((bar) => bar.remove());

		if (!file || plugin.settings.noteBarPosition === "hidden") {
			continue;
		}

		const reactions = plugin.manager.getBlockReactions(
			file.path,
			NOTE_ANCHOR_ID,
		);
		const barEl = createDiv({ cls: "br-note-bar br-pill-row" });
		renderReactionPills(barEl, {
			reactions,
			manager: plugin.manager,
			showAddButton: true,
			addButtonAlwaysVisible: reactions.length === 0,
			onPillClick: (key) => {
				plugin.manager.clickReaction(
					file.path,
					NOTE_ANCHOR_ID,
					key,
					file.basename,
					0,
				);
			},
			onPillDecrement: (key) => {
				plugin.manager.decrementReaction(file.path, NOTE_ANCHOR_ID, key);
			},
			onAddClick: () => {
				plugin.openPickerForNote(file);
			},
		});

		if (plugin.settings.noteBarPosition === "top") {
			view.contentEl.prepend(barEl);
		} else {
			view.contentEl.append(barEl);
		}
	}
}
