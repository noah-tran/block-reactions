import { ItemView, MarkdownView, TFile, type WorkspaceLeaf } from "obsidian";
import { NOTE_ANCHOR_ID } from "../core/anchoring";
import { parseReactionKey } from "../core/store";
import type { ExplorerSort } from "../types";
import type { ReactionManager } from "../vault/reaction-manager";

export const VIEW_TYPE_REACTIONS_EXPLORER = "block-reactions-explorer";

export class ReactionsExplorerView extends ItemView {
	private readonly manager: ReactionManager;
	private unsubscribe: (() => void) | null = null;
	private query = "";
	private selectedReaction = "";
	private sort: ExplorerSort = "count-desc";
	private chipsEl: HTMLElement | null = null;
	private listEl: HTMLElement | null = null;

	constructor(leaf: WorkspaceLeaf, manager: ReactionManager) {
		super(leaf);
		this.manager = manager;
	}

	getViewType(): string {
		return VIEW_TYPE_REACTIONS_EXPLORER;
	}

	getDisplayText(): string {
		return "Reactions explorer";
	}

	getIcon(): string {
		return "smile-plus";
	}

	async onOpen(): Promise<void> {
		this.renderShell();
		this.unsubscribe = this.manager.subscribe(() => {
			this.renderChips();
			this.renderList();
		});
		await Promise.resolve();
	}

	async onClose(): Promise<void> {
		if (this.unsubscribe) {
			this.unsubscribe();
			this.unsubscribe = null;
		}
		this.chipsEl = null;
		this.listEl = null;
		this.contentEl.empty();
		await Promise.resolve();
	}

	private renderShell(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass("br-explorer-container");

		const toolbar = contentEl.createDiv({ cls: "br-explorer-toolbar" });
		const searchInput = toolbar.createEl("input", {
			type: "search",
			cls: "br-explorer-search",
			attr: { placeholder: "Filter by note or text..." },
		});
		searchInput.value = this.query;
		searchInput.addEventListener("input", () => {
			this.query = searchInput.value;
			this.renderList();
		});

		const sortSelect = toolbar.createEl("select", {
			cls: "br-explorer-sort dropdown",
			attr: { "aria-label": "Sort reactions" },
		});
		sortSelect.createEl("option", {
			value: "count-desc",
			text: "Most reacted",
		});
		sortSelect.createEl("option", {
			value: "recent-desc",
			text: "Most recent",
		});
		sortSelect.value = this.sort;
		sortSelect.addEventListener("change", () => {
			this.sort = sortSelect.value as ExplorerSort;
			this.renderList();
		});

		this.chipsEl = contentEl.createDiv({ cls: "br-explorer-chips" });
		this.listEl = contentEl.createDiv({ cls: "br-explorer-list" });

		this.renderChips();
		this.renderList();
	}

	private renderChips(): void {
		if (!this.chipsEl) {
			return;
		}
		this.chipsEl.empty();

		const activeKeys = this.manager.getAllActiveReactionKeys();
		if (activeKeys.length === 0) {
			return;
		}

		const allChip = this.chipsEl.createEl("button", {
			cls: this.selectedReaction === "" ? "br-chip is-active" : "br-chip",
			text: "All",
			attr: { type: "button" },
		});
		allChip.addEventListener("click", () => {
			this.selectedReaction = "";
			this.renderChips();
			this.renderList();
		});

		for (const key of activeKeys.slice(0, 12)) {
			const chip = this.chipsEl.createEl("button", {
				cls: this.selectedReaction === key ? "br-chip is-active" : "br-chip",
				attr: { type: "button" },
			});
			const parsed = parseReactionKey(key);
			if (parsed.kind === "emoji") {
				chip.setText(parsed.value);
			} else {
				const url = this.manager.resolveCustomImageUrl(parsed.shortcode);
				if (url) {
					chip.createEl("img", {
						cls: "br-pill-img",
						attr: { src: url, alt: parsed.shortcode, loading: "lazy" },
					});
				} else {
					chip.setText(`:${parsed.shortcode}:`);
				}
			}
			chip.addEventListener("click", () => {
				this.selectedReaction = this.selectedReaction === key ? "" : key;
				this.renderChips();
				this.renderList();
			});
		}
	}

	private renderList(): void {
		if (!this.listEl) {
			return;
		}
		this.listEl.empty();

		const items = this.manager.queryExplorer({
			reactionKey: this.selectedReaction || undefined,
			query: this.query,
			sort: this.sort,
		});

		if (items.length === 0) {
			this.listEl.createDiv({
				cls: "br-explorer-empty",
				text: "No reacted blocks match the current filter.",
			});
			return;
		}

		for (const item of items) {
			const card = this.listEl.createEl("button", {
				cls: "br-explorer-card",
				attr: { type: "button" },
			});

			const topRow = card.createDiv({ cls: "br-explorer-card-header" });
			topRow.createSpan({
				cls: "br-explorer-note",
				text: item.notePath.replace(/\.md$/, ""),
			});
			topRow.createSpan({
				cls: "br-explorer-total",
				text: String(item.totalCount),
			});

			card.createDiv({
				cls: "br-explorer-excerpt",
				text:
					item.anchorId === NOTE_ANCHOR_ID
						? "Note reaction"
						: item.excerpt || "(Empty excerpt)",
			});

			const pillsRow = card.createDiv({ cls: "br-explorer-pills" });
			for (const { key, entry } of item.reactions) {
				const mini = pillsRow.createSpan({ cls: "br-mini-pill" });
				const parsed = parseReactionKey(key);
				if (parsed.kind === "emoji") {
					mini.createSpan({ text: `${parsed.value} ${entry.count}` });
				} else {
					const url = this.manager.resolveCustomImageUrl(parsed.shortcode);
					if (url) {
						mini.createEl("img", {
							cls: "br-pill-img",
							attr: { src: url, alt: parsed.shortcode, loading: "lazy" },
						});
					}
					mini.createSpan({ text: ` ${entry.count}` });
				}
			}

			card.addEventListener("click", () => {
				void this.jumpToBlock(item.notePath, item.anchorId, item.lineHint);
			});
		}
	}

	private async jumpToBlock(
		notePath: string,
		anchorId: string,
		lineHint: number,
	): Promise<void> {
		if (anchorId !== NOTE_ANCHOR_ID && !anchorId.startsWith("fp-")) {
			await this.app.workspace.openLinkText(
				`${notePath}#^${anchorId}`,
				"",
				false,
			);
			return;
		}

		const file = this.app.vault.getAbstractFileByPath(notePath);
		if (!(file instanceof TFile)) {
			return;
		}
		const leaf = this.app.workspace.getLeaf(false);
		await leaf.openFile(file);
		if (leaf.view instanceof MarkdownView && lineHint > 0) {
			leaf.view.editor.setCursor({ line: lineHint, ch: 0 });
			leaf.view.editor.scrollIntoView(
				{ from: { line: lineHint, ch: 0 }, to: { line: lineHint, ch: 0 } },
				true,
			);
		}
	}
}
