import type {
	BlockReactionRecord,
	ClickMode,
	ExplorerFilter,
	ExplorerItem,
	ReactionEntry,
	ReactionStoreData,
} from "../types";

export function createEmptyStore(): ReactionStoreData {
	return {
		version: 1,
		notes: {},
	};
}

export function parseStoreJson(raw: string): ReactionStoreData {
	if (!raw || !raw.trim()) {
		return createEmptyStore();
	}
	try {
		const parsed: unknown = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object") {
			return createEmptyStore();
		}
		const obj = parsed as Partial<ReactionStoreData>;
		if (!obj.notes || typeof obj.notes !== "object") {
			return createEmptyStore();
		}

		const notes: ReactionStoreData["notes"] = {};
		for (const [notePath, noteValue] of Object.entries(obj.notes)) {
			if (!notePath || !noteValue || typeof noteValue !== "object") {
				continue;
			}
			const cleanNote: Record<string, BlockReactionRecord> = {};
			for (const [anchorId, blockValue] of Object.entries(noteValue)) {
				if (!anchorId || !blockValue || typeof blockValue !== "object") {
					continue;
				}
				const b = blockValue as Partial<BlockReactionRecord>;
				if (!b.reactions || typeof b.reactions !== "object") {
					continue;
				}
				const cleanReactions: Record<string, ReactionEntry> = {};
				for (const [key, entry] of Object.entries(b.reactions)) {
					if (
						key &&
						entry &&
						typeof entry === "object" &&
						typeof entry.count === "number" &&
						Number.isFinite(entry.count) &&
						entry.count > 0
					) {
						cleanReactions[key] = {
							count: Math.round(entry.count),
							updatedAt:
								typeof entry.updatedAt === "number" &&
								Number.isFinite(entry.updatedAt)
									? entry.updatedAt
									: 0,
						};
					}
				}
				if (Object.keys(cleanReactions).length > 0) {
					cleanNote[anchorId] = {
						reactions: cleanReactions,
						excerpt: typeof b.excerpt === "string" ? b.excerpt : "",
						lineHint:
							typeof b.lineHint === "number" && Number.isFinite(b.lineHint)
								? Math.max(0, Math.round(b.lineHint))
								: 0,
						updatedAt:
							typeof b.updatedAt === "number" && Number.isFinite(b.updatedAt)
								? b.updatedAt
								: 0,
					};
				}
			}
			if (Object.keys(cleanNote).length > 0) {
				notes[notePath] = cleanNote;
			}
		}

		return { version: 1, notes };
	} catch {
		return createEmptyStore();
	}
}

export function serializeStoreJson(data: ReactionStoreData): string {
	return `${JSON.stringify(data, null, 2)}\n`;
}

export function makeEmojiKey(emoji: string): string {
	return `emoji:${emoji}`;
}

export function makeCustomKey(shortcode: string): string {
	return `custom:${shortcode}`;
}

export function parseReactionKey(
	key: string,
): { kind: "emoji"; value: string } | { kind: "custom"; shortcode: string } {
	if (key.startsWith("custom:")) {
		return { kind: "custom", shortcode: key.slice("custom:".length) };
	}
	if (key.startsWith("emoji:")) {
		return { kind: "emoji", value: key.slice("emoji:".length) };
	}
	return { kind: "emoji", value: key };
}

export interface ReactionClickMeta {
	excerpt: string;
	lineHint: number;
	now?: number;
}

export function applyReactionClick(
	data: ReactionStoreData,
	notePath: string,
	anchorId: string,
	reactionKey: string,
	mode: ClickMode,
	meta: ReactionClickMeta,
): void {
	const now = meta.now ?? Date.now();
	if (!data.notes[notePath]) {
		data.notes[notePath] = {};
	}
	const noteMap = data.notes[notePath];
	if (!noteMap[anchorId]) {
		noteMap[anchorId] = {
			reactions: {},
			excerpt: meta.excerpt,
			lineHint: meta.lineHint,
			updatedAt: now,
		};
	}

	const block = noteMap[anchorId];
	block.excerpt = meta.excerpt || block.excerpt;
	block.lineHint = meta.lineHint;
	block.updatedAt = now;

	const existing = block.reactions[reactionKey];
	if (mode === "toggle") {
		if (existing && existing.count > 0) {
			delete block.reactions[reactionKey];
		} else {
			block.reactions[reactionKey] = { count: 1, updatedAt: now };
		}
	} else {
		block.reactions[reactionKey] = {
			count: (existing?.count ?? 0) + 1,
			updatedAt: now,
		};
	}

	pruneEmptyContainers(data, notePath, anchorId);
}

export function decrementOrRemoveReaction(
	data: ReactionStoreData,
	notePath: string,
	anchorId: string,
	reactionKey: string,
	now = Date.now(),
): void {
	const block = data.notes[notePath]?.[anchorId];
	if (!block) {
		return;
	}
	const existing = block.reactions[reactionKey];
	if (!existing) {
		return;
	}
	if (existing.count <= 1) {
		delete block.reactions[reactionKey];
	} else {
		block.reactions[reactionKey] = {
			count: existing.count - 1,
			updatedAt: now,
		};
	}
	block.updatedAt = now;
	pruneEmptyContainers(data, notePath, anchorId);
}

function pruneEmptyContainers(
	data: ReactionStoreData,
	notePath: string,
	anchorId: string,
): void {
	const noteMap = data.notes[notePath];
	if (!noteMap) {
		return;
	}
	const block = noteMap[anchorId];
	if (block && Object.keys(block.reactions).length === 0) {
		delete noteMap[anchorId];
	}
	if (Object.keys(noteMap).length === 0) {
		delete data.notes[notePath];
	}
}

export function getBlockReactions(
	data: ReactionStoreData,
	notePath: string,
	anchorId: string,
): Array<{ key: string; entry: ReactionEntry }> {
	const block = data.notes[notePath]?.[anchorId];
	if (!block) {
		return [];
	}
	return Object.entries(block.reactions).map(([key, entry]) => ({
		key,
		entry,
	}));
}

export function migrateNotePath(
	data: ReactionStoreData,
	oldPath: string,
	newPath: string,
): boolean {
	if (oldPath === newPath || !data.notes[oldPath]) {
		return false;
	}
	data.notes[newPath] = data.notes[oldPath];
	delete data.notes[oldPath];
	return true;
}

export function removeNoteReactions(
	data: ReactionStoreData,
	notePath: string,
): boolean {
	if (!data.notes[notePath]) {
		return false;
	}
	delete data.notes[notePath];
	return true;
}

export function getAllActiveReactionKeys(data: ReactionStoreData): string[] {
	const counts = new Map<string, number>();
	for (const noteMap of Object.values(data.notes)) {
		for (const block of Object.values(noteMap)) {
			for (const [key, entry] of Object.entries(block.reactions)) {
				counts.set(key, (counts.get(key) ?? 0) + entry.count);
			}
		}
	}
	return [...counts.entries()]
		.sort((a, b) => b[1] - a[1])
		.map(([key]) => key);
}

export function queryReactedBlocks(
	data: ReactionStoreData,
	filter: ExplorerFilter,
): ExplorerItem[] {
	const folderPrefix = filter.folderPrefix?.trim().replace(/^\/+|\/+$/g, "") ?? "";
	const query = filter.query?.trim().toLowerCase() ?? "";
	const items: ExplorerItem[] = [];

	for (const [notePath, noteMap] of Object.entries(data.notes)) {
		if (
			folderPrefix &&
			notePath !== folderPrefix &&
			!notePath.startsWith(`${folderPrefix}/`)
		) {
			continue;
		}
		for (const [anchorId, block] of Object.entries(noteMap)) {
			const reactionList = Object.entries(block.reactions).map(
				([key, entry]) => ({ key, entry }),
			);
			if (reactionList.length === 0) {
				continue;
			}
			if (
				filter.reactionKey &&
				!reactionList.some((item) => item.key === filter.reactionKey)
			) {
				continue;
			}
			if (
				query &&
				!notePath.toLowerCase().includes(query) &&
				!block.excerpt.toLowerCase().includes(query)
			) {
				continue;
			}

			const totalCount = reactionList.reduce(
				(sum, item) => sum + item.entry.count,
				0,
			);
			items.push({
				notePath,
				anchorId,
				excerpt: block.excerpt,
				lineHint: block.lineHint,
				updatedAt: block.updatedAt,
				totalCount,
				reactions: reactionList,
			});
		}
	}

	items.sort((a, b) => {
		if (filter.sort === "recent-desc") {
			return b.updatedAt - a.updatedAt || b.totalCount - a.totalCount;
		}
		return b.totalCount - a.totalCount || b.updatedAt - a.updatedAt;
	});

	return items;
}
