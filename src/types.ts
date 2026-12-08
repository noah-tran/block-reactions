export type ClickMode = "counter" | "toggle";

export type NoteBarPosition = "top" | "bottom" | "hidden";

export interface ReactionEntry {
	count: number;
	updatedAt: number;
}

export interface BlockReactionRecord {
	reactions: Record<string, ReactionEntry>;
	excerpt: string;
	lineHint: number;
	updatedAt: number;
}

export type NoteReactions = Record<string, BlockReactionRecord>;

export interface ReactionStoreData {
	version: 1;
	notes: Record<string, NoteReactions>;
}

export interface BlockReactionsSettings {
	clickMode: ClickMode;
	noteBarPosition: NoteBarPosition;
	quickEmojis: string[];
	sidecarPath: string;
	neverModifyMarkdown: boolean;
	customImageFolder: string;
	showHoverAddButton: boolean;
}

export interface CustomImageItem {
	shortcode: string;
	key: string;
	path: string;
	basename: string;
}

export interface EmojiItem {
	emoji: string;
	key: string;
	name: string;
	keywords: string[];
	category: string;
}

export type ExplorerSort = "count-desc" | "recent-desc";

export interface ExplorerFilter {
	reactionKey?: string;
	folderPrefix?: string;
	query?: string;
	sort: ExplorerSort;
}

export interface ExplorerItem {
	notePath: string;
	anchorId: string;
	excerpt: string;
	lineHint: number;
	updatedAt: number;
	totalCount: number;
	reactions: Array<{ key: string; entry: ReactionEntry }>;
}
