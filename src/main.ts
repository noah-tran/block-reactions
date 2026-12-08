import {
	MarkdownView,
	Notice,
	Plugin,
	TFile,
	type Editor,
	type MarkdownFileInfo,
} from "obsidian";
import {
	NOTE_ANCHOR_ID,
	appendBlockIdToLine,
	computeContentFingerprint,
	extractBlockId,
	extractExcerpt,
	findBlockEndLine,
	generateBlockId,
	isReactableLine,
} from "./core/anchoring";
import { mergeSettings } from "./core/settings";
import {
	createLivePreviewExtension,
	reactionsRefreshEffect,
} from "./editor/live-preview";
import {
	refreshNoteLevelBars,
	registerReadingViewProcessor,
} from "./editor/reading-view";
import type { BlockReactionsSettings } from "./types";
import {
	ReactionsExplorerView,
	VIEW_TYPE_REACTIONS_EXPLORER,
} from "./ui/explorer-view";
import { ReactionPickerModal } from "./ui/picker-modal";
import { BlockReactionsSettingTab } from "./ui/settings-tab";
import { ReactionManager } from "./vault/reaction-manager";

export default class BlockReactionsPlugin extends Plugin {
	settings: BlockReactionsSettings = mergeSettings({});
	manager!: ReactionManager;
	private unsubscribeManager: (() => void) | null = null;

	async onload(): Promise<void> {
		await this.loadSettings();
		this.manager = new ReactionManager(this.app, () => this.settings);

		this.registerView(
			VIEW_TYPE_REACTIONS_EXPLORER,
			(leaf) => new ReactionsExplorerView(leaf, this.manager),
		);

		this.registerEditorExtension(createLivePreviewExtension(this));
		registerReadingViewProcessor(this);

		this.addRibbonIcon("smile-plus", "Open reactions explorer", () => {
			void this.activateExplorerView();
		});

		this.addCommand({
			id: "add-reaction-to-block",
			name: "Add reaction to current block",
			editorCallback: (
				editor: Editor,
				ctx: MarkdownView | MarkdownFileInfo,
			) => {
				const file = ctx.file;
				if (!file) {
					new Notice("Open a Markdown note first.");
					return;
				}
				const cursorLine = editor.getCursor().line;
				void this.openPickerForLine(file.path, cursorLine);
			},
		});

		this.addCommand({
			id: "add-reaction-to-note",
			name: "Add reaction to current note",
			editorCallback: (
				_editor: Editor,
				ctx: MarkdownView | MarkdownFileInfo,
			) => {
				if (!ctx.file) {
					new Notice("Open a Markdown note first.");
					return;
				}
				this.openPickerForNote(ctx.file);
			},
		});

		this.addCommand({
			id: "open-reactions-explorer",
			name: "Open reactions explorer",
			callback: () => {
				void this.activateExplorerView();
			},
		});

		this.registerEvent(
			this.app.workspace.on("editor-menu", (menu, editor, ctx) => {
				if (!ctx.file) {
					return;
				}
				const filePath = ctx.file.path;
				const cursorLine = editor.getCursor().line;
				menu.addItem((item) => {
					item
						.setTitle("Add reaction to block")
						.setIcon("smile-plus")
						.onClick(() => {
							void this.openPickerForLine(filePath, cursorLine);
						});
				});
			}),
		);

		this.registerEvent(
			this.app.vault.on("rename", (file, oldPath) => {
				if (file instanceof TFile) {
					this.manager.handleRename(oldPath, file.path);
				}
				this.manager.rebuildCustomImageIndex();
			}),
		);

		this.registerEvent(
			this.app.vault.on("delete", (file) => {
				if (file instanceof TFile) {
					this.manager.handleDelete(file.path);
				}
				this.manager.rebuildCustomImageIndex();
			}),
		);

		this.registerEvent(
			this.app.vault.on("create", () => {
				this.manager.rebuildCustomImageIndex();
			}),
		);

		this.registerEvent(
			this.app.vault.on("modify", (file) => {
				if (file instanceof TFile && file.path === this.settings.sidecarPath) {
					void this.manager.reloadFromVault();
				}
			}),
		);

		this.registerEvent(
			this.app.workspace.on("active-leaf-change", () => {
				refreshNoteLevelBars(this);
			}),
		);

		this.registerEvent(
			this.app.workspace.on("layout-change", () => {
				refreshNoteLevelBars(this);
			}),
		);

		this.unsubscribeManager = this.manager.subscribe(() => {
			this.refreshAllViews();
		});

		this.addSettingTab(new BlockReactionsSettingTab(this.app, this));

		this.app.workspace.onLayoutReady(() => {
			void this.manager.initialize().then(() => {
				this.refreshAllViews();
			});
		});
	}

	onunload(): void {
		if (this.unsubscribeManager) {
			this.unsubscribeManager();
			this.unsubscribeManager = null;
		}
		this.manager.dispose();
	}

	async loadSettings(): Promise<void> {
		const raw: unknown = await this.loadData();
		this.settings = mergeSettings(raw);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	refreshAllViews(): void {
		const leaves = this.app.workspace.getLeavesOfType("markdown");
		const stamp = Date.now();
		for (const leaf of leaves) {
			if (!(leaf.view instanceof MarkdownView)) {
				continue;
			}
			const cm = (
				leaf.view.editor as unknown as {
					cm?: { dispatch: (spec: unknown) => void };
				}
			).cm;
			if (cm && typeof cm.dispatch === "function") {
				cm.dispatch({ effects: reactionsRefreshEffect.of(stamp) });
			}
			leaf.view.previewMode?.rerender(true);
		}
		refreshNoteLevelBars(this);
	}

	openPickerForNote(file: TFile): void {
		new ReactionPickerModal({
			app: this.app,
			manager: this.manager,
			quickEmojis: this.settings.quickEmojis,
			onSelect: (reactionKey) => {
				this.manager.clickReaction(
					file.path,
					NOTE_ANCHOR_ID,
					reactionKey,
					file.basename,
					0,
				);
			},
		}).open();
	}

	async openPickerForLine(
		notePath: string,
		cursorLine: number,
		precomputedAnchor?: string,
		precomputedExcerpt?: string,
	): Promise<void> {
		const file = this.app.vault.getAbstractFileByPath(notePath);
		if (!(file instanceof TFile)) {
			return;
		}

		const content = await this.app.vault.read(file);
		const lines = content.split(/\r?\n/);
		const targetLine = findBlockEndLine(lines, cursorLine);
		const lineText = lines[targetLine] ?? "";

		if (!isReactableLine(lineText, false, false)) {
			new Notice("Move the cursor to a non-empty text block first.");
			return;
		}

		new ReactionPickerModal({
			app: this.app,
			manager: this.manager,
			quickEmojis: this.settings.quickEmojis,
			onSelect: (reactionKey) => {
				void this.applyBlockReaction(
					file,
					targetLine,
					reactionKey,
					precomputedAnchor,
					precomputedExcerpt,
				);
			},
		}).open();
	}

	private async applyBlockReaction(
		file: TFile,
		targetLine: number,
		reactionKey: string,
		precomputedAnchor?: string,
		precomputedExcerpt?: string,
	): Promise<void> {
		const content = await this.app.vault.read(file);
		const lines = content.split(/\r?\n/);
		const lineText = lines[targetLine] ?? "";
		const excerpt = precomputedExcerpt || extractExcerpt(lineText);

		let anchorId = precomputedAnchor || extractBlockId(lineText);

		if (!anchorId && !this.settings.neverModifyMarkdown) {
			const existingIds = new Set<string>();
			for (const line of lines) {
				const found = extractBlockId(line);
				if (found) {
					existingIds.add(found);
				}
			}
			const newId = generateBlockId(existingIds);
			lines[targetLine] = appendBlockIdToLine(lineText, newId);
			await this.app.vault.modify(file, lines.join("\n"));
			anchorId = newId;
		} else if (!anchorId) {
			anchorId = computeContentFingerprint(lineText);
		}

		this.manager.clickReaction(
			file.path,
			anchorId,
			reactionKey,
			excerpt,
			targetLine,
		);
	}

	async activateExplorerView(): Promise<void> {
		const existing = this.app.workspace.getLeavesOfType(
			VIEW_TYPE_REACTIONS_EXPLORER,
		);
		if (existing.length > 0) {
			await this.app.workspace.revealLeaf(existing[0]);
			return;
		}
		const leaf = this.app.workspace.getRightLeaf(false);
		if (leaf) {
			await leaf.setViewState({
				type: VIEW_TYPE_REACTIONS_EXPLORER,
				active: true,
			});
			await this.app.workspace.revealLeaf(leaf);
		}
	}
}
