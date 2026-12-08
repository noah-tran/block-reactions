import {
	RangeSetBuilder,
	StateEffect,
	type Extension,
} from "@codemirror/state";
import {
	Decoration,
	ViewPlugin,
	WidgetType,
	type DecorationSet,
	type EditorView,
	type ViewUpdate,
} from "@codemirror/view";
import { editorInfoField, editorLivePreviewField } from "obsidian";
import {
	computeContentFingerprint,
	extractBlockId,
	extractExcerpt,
	isReactableLine,
} from "../core/anchoring";
import type BlockReactionsPlugin from "../main";
import type { ReactionEntry } from "../types";
import { renderReactionPills } from "../ui/pill-renderer";

export const reactionsRefreshEffect = StateEffect.define<number>();

class ReactionPillRowWidget extends WidgetType {
	private readonly plugin: BlockReactionsPlugin;
	private readonly notePath: string;
	private readonly anchorId: string;
	private readonly lineNumber: number;
	private readonly excerpt: string;
	private readonly reactions: Array<{ key: string; entry: ReactionEntry }>;
	private readonly isPlaceholderOnly: boolean;

	constructor(
		plugin: BlockReactionsPlugin,
		notePath: string,
		anchorId: string,
		lineNumber: number,
		excerpt: string,
		reactions: Array<{ key: string; entry: ReactionEntry }>,
		isPlaceholderOnly: boolean,
	) {
		super();
		this.plugin = plugin;
		this.notePath = notePath;
		this.anchorId = anchorId;
		this.lineNumber = lineNumber;
		this.excerpt = excerpt;
		this.reactions = reactions;
		this.isPlaceholderOnly = isPlaceholderOnly;
	}

	eq(other: ReactionPillRowWidget): boolean {
		if (
			this.notePath !== other.notePath ||
			this.anchorId !== other.anchorId ||
			this.lineNumber !== other.lineNumber ||
			this.isPlaceholderOnly !== other.isPlaceholderOnly ||
			this.reactions.length !== other.reactions.length
		) {
			return false;
		}
		for (let i = 0; i < this.reactions.length; i += 1) {
			if (
				this.reactions[i].key !== other.reactions[i].key ||
				this.reactions[i].entry.count !== other.reactions[i].entry.count
			) {
				return false;
			}
		}
		return true;
	}

	toDOM(): HTMLElement {
		const wrapper = createDiv({
			cls: this.isPlaceholderOnly
				? "br-pill-row br-pill-row-lp br-pill-row-ghost"
				: "br-pill-row br-pill-row-lp",
		});

		renderReactionPills(wrapper, {
			reactions: this.reactions,
			manager: this.plugin.manager,
			showAddButton: this.plugin.settings.showHoverAddButton,
			addButtonAlwaysVisible: this.isPlaceholderOnly,
			onPillClick: (key) => {
				this.plugin.manager.clickReaction(
					this.notePath,
					this.anchorId,
					key,
					this.excerpt,
					this.lineNumber,
				);
			},
			onPillDecrement: (key) => {
				this.plugin.manager.decrementReaction(
					this.notePath,
					this.anchorId,
					key,
				);
			},
			onAddClick: () => {
				void this.plugin.openPickerForLine(
					this.notePath,
					this.lineNumber,
				);
			},
		});

		return wrapper;
	}

	ignoreEvent(): boolean {
		return true;
	}
}

export function createLivePreviewExtension(
	plugin: BlockReactionsPlugin,
): Extension {
	return ViewPlugin.fromClass(
		class {
			decorations: DecorationSet;

			constructor(view: EditorView) {
				this.decorations = this.buildDecorations(view);
			}

			update(update: ViewUpdate): void {
				const hasRefresh = update.transactions.some((tr) =>
					tr.effects.some((e) => e.is(reactionsRefreshEffect)),
				);
				if (
					update.docChanged ||
					update.viewportChanged ||
					update.selectionSet ||
					hasRefresh
				) {
					this.decorations = this.buildDecorations(update.view);
				}
			}

			buildDecorations(view: EditorView): DecorationSet {
				const builder = new RangeSetBuilder<Decoration>();
				const isLivePreview = view.state.field(editorLivePreviewField, false);
				if (!isLivePreview) {
					return builder.finish();
				}

				const info = view.state.field(editorInfoField, false);
				const notePath = info?.file?.path;
				if (!notePath) {
					return builder.finish();
				}

				const noteReactions = plugin.manager.getNoteReactions(notePath);
				const showGhost = plugin.settings.showHoverAddButton;
				if (!noteReactions && !showGhost) {
					return builder.finish();
				}

				const doc = view.state.doc;
				const cursorLine = doc.lineAt(view.state.selection.main.head).number;
				const seenLines = new Set<number>();

				let inFrontmatter = false;
				let inCodeFence = false;
				let scanLine = 1;

				for (const { from, to } of view.visibleRanges) {
					const startLine = doc.lineAt(from).number;
					const endLine = doc.lineAt(to).number;

					while (scanLine < startLine) {
						const txt = doc.line(scanLine).text.trim();
						if (scanLine === 1 && txt === "---") {
							inFrontmatter = true;
						} else if (inFrontmatter && (txt === "---" || txt === "...")) {
							inFrontmatter = false;
						} else if (!inFrontmatter && /^(`{3,}|~{3,})/.test(txt)) {
							inCodeFence = !inCodeFence;
						}
						scanLine += 1;
					}

					for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
						if (seenLines.has(lineNo)) {
							continue;
						}
						seenLines.add(lineNo);

						const lineObj = doc.line(lineNo);
						const trimmed = lineObj.text.trim();

						if (lineNo === 1 && trimmed === "---") {
							inFrontmatter = true;
							continue;
						}
						if (inFrontmatter) {
							if (trimmed === "---" || trimmed === "...") {
								inFrontmatter = false;
							}
							continue;
						}
						if (/^(`{3,}|~{3,})/.test(trimmed)) {
							inCodeFence = !inCodeFence;
							continue;
						}

						if (!isReactableLine(lineObj.text, false, inCodeFence)) {
							continue;
						}

						const blockId = extractBlockId(lineObj.text);
						const fp = computeContentFingerprint(lineObj.text);
						const anchorId =
							blockId && noteReactions?.[blockId]
								? blockId
								: noteReactions?.[fp]
									? fp
									: blockId ?? fp;

						const reactions = plugin.manager.getBlockReactions(
							notePath,
							anchorId,
						);
						const isActiveLine = lineNo === cursorLine;

						if (reactions.length === 0 && !(showGhost && isActiveLine)) {
							continue;
						}

						const widget = new ReactionPillRowWidget(
							plugin,
							notePath,
							anchorId,
							lineNo - 1,
							extractExcerpt(lineObj.text),
							reactions,
							reactions.length === 0,
						);

						builder.add(
							lineObj.to,
							lineObj.to,
							Decoration.widget({
								widget,
								side: 1,
							}),
						);
					}
					scanLine = endLine + 1;
				}

				return builder.finish();
			}
		},
		{
			decorations: (v) => v.decorations,
		},
	);
}
