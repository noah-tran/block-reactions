import { Modal, type App } from "obsidian";
import { searchEmojis } from "../core/emoji-data";
import { makeEmojiKey } from "../core/store";
import type { CustomImageItem, EmojiItem } from "../types";
import type { ReactionManager } from "../vault/reaction-manager";

type PickerTab = "all" | "emoji" | "custom";

export interface ReactionPickerOptions {
	app: App;
	manager: ReactionManager;
	quickEmojis: readonly string[];
	onSelect: (reactionKey: string) => void;
}

export class ReactionPickerModal extends Modal {
	private readonly manager: ReactionManager;
	private readonly quickEmojis: readonly string[];
	private readonly onSelect: (reactionKey: string) => void;

	private query = "";
	private activeTab: PickerTab = "all";
	private gridEl: HTMLElement | null = null;
	private tabButtons: Map<PickerTab, HTMLButtonElement> = new Map();
	private firstResultKey: string | null = null;

	constructor(options: ReactionPickerOptions) {
		super(options.app);
		this.manager = options.manager;
		this.quickEmojis = options.quickEmojis;
		this.onSelect = options.onSelect;
	}

	onOpen(): void {
		const { contentEl, modalEl } = this;
		modalEl.addClass("br-picker-modal");
		contentEl.empty();

		contentEl.createEl("h2", {
			text: "Add reaction",
			cls: "br-picker-title",
		});

		const quickRow = contentEl.createDiv({ cls: "br-quick-row" });
		for (const emoji of this.quickEmojis) {
			const btn = quickRow.createEl("button", {
				cls: "br-quick-btn",
				text: emoji,
				attr: { type: "button", "aria-label": `React with ${emoji}` },
			});
			btn.addEventListener("click", () => {
				this.pick(makeEmojiKey(emoji));
			});
		}

		const searchInput = contentEl.createEl("input", {
			type: "search",
			cls: "br-picker-search",
			attr: { placeholder: "Search emojis or custom images..." },
		});
		searchInput.addEventListener("input", () => {
			this.query = searchInput.value;
			this.renderGrid();
		});
		searchInput.addEventListener("keydown", (evt) => {
			if (evt.key === "Enter" && this.firstResultKey) {
				evt.preventDefault();
				this.pick(this.firstResultKey);
			}
		});

		const customImages = this.manager.getCustomImages();
		if (customImages.length > 0) {
			const tabsEl = contentEl.createDiv({ cls: "br-picker-tabs" });
			const tabs: Array<{ id: PickerTab; label: string }> = [
				{ id: "all", label: "All" },
				{ id: "emoji", label: "Emoji" },
				{ id: "custom", label: "Custom" },
			];
			for (const tab of tabs) {
				const btn = tabsEl.createEl("button", {
					cls: "br-tab-btn",
					text: tab.label,
					attr: { type: "button" },
				});
				btn.addEventListener("click", () => {
					this.activeTab = tab.id;
					this.updateTabButtons();
					this.renderGrid();
				});
				this.tabButtons.set(tab.id, btn);
			}
			this.updateTabButtons();
		}

		this.gridEl = contentEl.createDiv({ cls: "br-picker-grid" });
		this.renderGrid();
		searchInput.focus();
	}

	onClose(): void {
		this.tabButtons.clear();
		this.gridEl = null;
		this.contentEl.empty();
	}

	private updateTabButtons(): void {
		for (const [id, btn] of this.tabButtons.entries()) {
			btn.toggleClass("is-active", id === this.activeTab);
		}
	}

	private pick(reactionKey: string): void {
		this.close();
		this.onSelect(reactionKey);
	}

	private renderGrid(): void {
		if (!this.gridEl) {
			return;
		}
		this.gridEl.empty();
		this.firstResultKey = null;

		const trimmed = this.query.trim().toLowerCase();
		const customMatches: CustomImageItem[] =
			this.activeTab === "emoji"
				? []
				: this.manager
						.getCustomImages()
						.filter(
							(img) =>
								!trimmed ||
								img.shortcode.includes(trimmed) ||
								img.basename.toLowerCase().includes(trimmed),
						);

		const emojiMatches: EmojiItem[] =
			this.activeTab === "custom" ? [] : searchEmojis(this.query);

		for (const img of customMatches) {
			if (!this.firstResultKey) {
				this.firstResultKey = img.key;
			}
			const url = this.manager.resolveCustomImageUrl(img.shortcode);
			const tile = this.gridEl.createEl("button", {
				cls: "br-picker-tile br-picker-tile-custom",
				attr: {
					type: "button",
					title: `:${img.shortcode}:`,
					"aria-label": img.shortcode,
				},
			});
			if (url) {
				tile.createEl("img", {
					cls: "br-picker-tile-img",
					attr: { src: url, alt: img.shortcode, loading: "lazy" },
				});
			} else {
				tile.setText(`:${img.shortcode}:`);
			}
			tile.addEventListener("click", () => {
				this.pick(img.key);
			});
		}

		for (const item of emojiMatches) {
			if (!this.firstResultKey) {
				this.firstResultKey = item.key;
			}
			const tile = this.gridEl.createEl("button", {
				cls: "br-picker-tile",
				text: item.emoji,
				attr: {
					type: "button",
					title: item.name,
					"aria-label": item.name,
				},
			});
			tile.addEventListener("click", () => {
				this.pick(item.key);
			});
		}

		if (customMatches.length === 0 && emojiMatches.length === 0) {
			this.gridEl.createDiv({
				cls: "br-picker-empty",
				text: "No matching reactions.",
			});
		}
	}
}
