import type {
	BlockReactionsSettings,
	ClickMode,
	NoteBarPosition,
} from "../types";

export const DEFAULT_QUICK_EMOJIS: readonly string[] = [
	"🔥",
	"💡",
	"❤️",
	"⭐",
	"🤔",
	"✅",
	"👀",
	"📌",
];

export const DEFAULT_SETTINGS: BlockReactionsSettings = {
	clickMode: "counter",
	noteBarPosition: "bottom",
	quickEmojis: [...DEFAULT_QUICK_EMOJIS],
	sidecarPath: "_block-reactions.json",
	neverModifyMarkdown: false,
	customImageFolder: "",
	showHoverAddButton: true,
};

const VALID_CLICK_MODES: ReadonlySet<ClickMode> = new Set([
	"counter",
	"toggle",
]);

const VALID_BAR_POSITIONS: ReadonlySet<NoteBarPosition> = new Set([
	"top",
	"bottom",
	"hidden",
]);

export function normalizeSidecarPath(input: string): string {
	const trimmed = input.trim().replace(/^\/+|\/+$/g, "");
	if (!trimmed) {
		return DEFAULT_SETTINGS.sidecarPath;
	}
	return trimmed.endsWith(".json") ? trimmed : `${trimmed}.json`;
}

export function normalizeCustomImageFolder(input: string): string {
	return input.trim().replace(/^\/+|\/+$/g, "");
}

export function parseQuickEmojisInput(input: string): string[] {
	const parts = input
		.split(/[\s,]+/)
		.map((part) => part.trim())
		.filter(Boolean);
	const unique: string[] = [];
	const seen = new Set<string>();
	for (const part of parts) {
		if (!seen.has(part)) {
			seen.add(part);
			unique.push(part);
		}
	}
	return unique.length > 0 ? unique.slice(0, 16) : [...DEFAULT_QUICK_EMOJIS];
}

export function mergeSettings(raw: unknown): BlockReactionsSettings {
	const obj =
		raw && typeof raw === "object"
			? (raw as Partial<BlockReactionsSettings>)
			: {};

	const clickMode = VALID_CLICK_MODES.has(obj.clickMode as ClickMode)
		? (obj.clickMode as ClickMode)
		: DEFAULT_SETTINGS.clickMode;

	const noteBarPosition = VALID_BAR_POSITIONS.has(
		obj.noteBarPosition as NoteBarPosition,
	)
		? (obj.noteBarPosition as NoteBarPosition)
		: DEFAULT_SETTINGS.noteBarPosition;

	const quickEmojis = Array.isArray(obj.quickEmojis)
		? parseQuickEmojisInput(
				obj.quickEmojis
					.filter((item): item is string => typeof item === "string")
					.join(" "),
			)
		: [...DEFAULT_QUICK_EMOJIS];

	const sidecarPath =
		typeof obj.sidecarPath === "string"
			? normalizeSidecarPath(obj.sidecarPath)
			: DEFAULT_SETTINGS.sidecarPath;

	const customImageFolder =
		typeof obj.customImageFolder === "string"
			? normalizeCustomImageFolder(obj.customImageFolder)
			: DEFAULT_SETTINGS.customImageFolder;

	return {
		clickMode,
		noteBarPosition,
		quickEmojis,
		sidecarPath,
		neverModifyMarkdown:
			typeof obj.neverModifyMarkdown === "boolean"
				? obj.neverModifyMarkdown
				: DEFAULT_SETTINGS.neverModifyMarkdown,
		customImageFolder,
		showHoverAddButton:
			typeof obj.showHoverAddButton === "boolean"
				? obj.showHoverAddButton
				: DEFAULT_SETTINGS.showHoverAddButton,
	};
}
