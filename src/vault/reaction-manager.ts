import { TFile, TFolder, normalizePath, type App } from "obsidian";
import { buildCustomImageIndex, type FileLike } from "../core/custom-images";
import { normalizeCustomImageFolder } from "../core/settings";
import {
	applyReactionClick,
	createEmptyStore,
	decrementOrRemoveReaction,
	getAllActiveReactionKeys,
	getBlockReactions,
	migrateNotePath,
	parseStoreJson,
	queryReactedBlocks,
	removeNoteReactions,
	serializeStoreJson,
} from "../core/store";
import type {
	BlockReactionsSettings,
	CustomImageItem,
	ExplorerFilter,
	ExplorerItem,
	NoteReactions,
	ReactionEntry,
	ReactionStoreData,
} from "../types";

function collectFolderFiles(folder: TFolder, out: FileLike[]): void {
	for (const child of folder.children) {
		if (child instanceof TFile) {
			out.push({
				path: child.path,
				basename: child.basename,
				extension: child.extension,
			});
		} else if (child instanceof TFolder) {
			collectFolderFiles(child, out);
		}
	}
}

export class ReactionManager {
	private readonly app: App;
	private getSettings: () => BlockReactionsSettings;
	private data: ReactionStoreData = createEmptyStore();
	private customImages: CustomImageItem[] = [];
	private customImageByShortcode: Map<string, CustomImageItem> = new Map();
	private listeners: Set<() => void> = new Set();
	private saveTimer: number | null = null;
	private lastWrittenJson: string | null = null;

	constructor(app: App, getSettings: () => BlockReactionsSettings) {
		this.app = app;
		this.getSettings = getSettings;
	}

	subscribe(listener: () => void): () => void {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}

	private notify(): void {
		for (const listener of this.listeners) {
			listener();
		}
	}

	async initialize(): Promise<void> {
		await this.reloadFromVault();
		this.rebuildCustomImageIndex();
	}

	dispose(): void {
		if (this.saveTimer !== null) {
			window.clearTimeout(this.saveTimer);
			this.saveTimer = null;
		}
		this.listeners.clear();
	}

	async reloadFromVault(): Promise<void> {
		const path = normalizePath(this.getSettings().sidecarPath);
		const file = this.app.vault.getAbstractFileByPath(path);
		if (file instanceof TFile) {
			const raw = await this.app.vault.read(file);
			if (raw === this.lastWrittenJson) {
				return;
			}
			this.data = parseStoreJson(raw);
		} else {
			this.data = createEmptyStore();
		}
		this.notify();
	}

	rebuildCustomImageIndex(): void {
		const folder = normalizeCustomImageFolder(
			this.getSettings().customImageFolder,
		);
		const files: FileLike[] = [];
		if (folder) {
			const folderEntry = this.app.vault.getAbstractFileByPath(
				normalizePath(folder),
			);
			if (folderEntry instanceof TFolder) {
				collectFolderFiles(folderEntry, files);
			}
		}
		this.customImages = buildCustomImageIndex(files, folder);
		this.customImageByShortcode.clear();
		for (const item of this.customImages) {
			this.customImageByShortcode.set(item.shortcode, item);
		}
		this.notify();
	}

	getCustomImages(): readonly CustomImageItem[] {
		return this.customImages;
	}

	resolveCustomImageUrl(shortcode: string): string | null {
		const item = this.customImageByShortcode.get(shortcode);
		if (!item) {
			return null;
		}
		const file = this.app.vault.getAbstractFileByPath(item.path);
		if (!(file instanceof TFile)) {
			return null;
		}
		return this.app.vault.getResourcePath(file);
	}

	getNoteReactions(notePath: string): NoteReactions | undefined {
		return this.data.notes[notePath];
	}

	getBlockReactions(
		notePath: string,
		anchorId: string,
	): Array<{ key: string; entry: ReactionEntry }> {
		return getBlockReactions(this.data, notePath, anchorId);
	}

	getAllActiveReactionKeys(): string[] {
		return getAllActiveReactionKeys(this.data);
	}

	queryExplorer(filter: ExplorerFilter): ExplorerItem[] {
		return queryReactedBlocks(this.data, filter);
	}

	clickReaction(
		notePath: string,
		anchorId: string,
		reactionKey: string,
		excerpt: string,
		lineHint: number,
	): void {
		applyReactionClick(
			this.data,
			notePath,
			anchorId,
			reactionKey,
			this.getSettings().clickMode,
			{ excerpt, lineHint },
		);
		this.scheduleSave();
		this.notify();
	}

	decrementReaction(
		notePath: string,
		anchorId: string,
		reactionKey: string,
	): void {
		decrementOrRemoveReaction(this.data, notePath, anchorId, reactionKey);
		this.scheduleSave();
		this.notify();
	}

	handleRename(oldPath: string, newPath: string): void {
		if (migrateNotePath(this.data, oldPath, newPath)) {
			this.scheduleSave();
			this.notify();
		}
	}

	handleDelete(path: string): void {
		if (removeNoteReactions(this.data, path)) {
			this.scheduleSave();
			this.notify();
		}
	}

	pruneOrphanNotes(): number {
		let removed = 0;
		for (const notePath of Object.keys(this.data.notes)) {
			const existing = this.app.vault.getAbstractFileByPath(notePath);
			if (!(existing instanceof TFile)) {
				delete this.data.notes[notePath];
				removed += 1;
			}
		}
		if (removed > 0) {
			this.scheduleSave();
			this.notify();
		}
		return removed;
	}

	private scheduleSave(): void {
		if (this.saveTimer !== null) {
			window.clearTimeout(this.saveTimer);
		}
		this.saveTimer = window.setTimeout(() => {
			this.saveTimer = null;
			void this.flushSave();
		}, 300);
	}

	async flushSave(): Promise<void> {
		const path = normalizePath(this.getSettings().sidecarPath);
		const json = serializeStoreJson(this.data);
		this.lastWrittenJson = json;

		const slashIdx = path.lastIndexOf("/");
		if (slashIdx > 0) {
			const folder = path.slice(0, slashIdx);
			await this.ensureFolder(folder);
		}

		const existing = this.app.vault.getAbstractFileByPath(path);
		if (existing instanceof TFile) {
			await this.app.vault.modify(existing, json);
		} else if (!existing) {
			await this.app.vault.create(path, json);
		}
	}

	private async ensureFolder(folderPath: string): Promise<void> {
		const parts = folderPath.split("/").filter(Boolean);
		let current = "";
		for (const part of parts) {
			current = current ? `${current}/${part}` : part;
			if (!this.app.vault.getAbstractFileByPath(current)) {
				await this.app.vault.createFolder(current);
			}
		}
	}
}
