export const NOTE_ANCHOR_ID = "__note__";

const BLOCK_ID_SUFFIX_REGEX = /(?:^|\s)\^([a-zA-Z0-9-]+)\s*$/;

export function extractBlockId(lineText: string): string | null {
	const match = lineText.match(BLOCK_ID_SUFFIX_REGEX);
	return match ? match[1] : null;
}

export function appendBlockIdToLine(
	lineText: string,
	blockId: string,
): string {
	if (extractBlockId(lineText)) {
		return lineText;
	}
	const trimmedEnd = lineText.replace(/\s+$/, "");
	if (!trimmedEnd) {
		return `^${blockId}`;
	}
	return `${trimmedEnd} ^${blockId}`;
}

export function generateBlockId(
	existingIds: Set<string>,
	randomFn: () => number = Math.random,
): string {
	const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
	for (let attempt = 0; attempt < 50; attempt += 1) {
		let suffix = "";
		for (let i = 0; i < 6; i += 1) {
			const idx = Math.floor(randomFn() * alphabet.length) % alphabet.length;
			suffix += alphabet[idx];
		}
		const candidate = `br-${suffix}`;
		if (!existingIds.has(candidate)) {
			return candidate;
		}
	}
	return `br-${Date.now().toString(36)}`;
}

export function computeContentFingerprint(text: string): string {
	const normalized = text
		.replace(/\s*\^[a-zA-Z0-9-]+\s*$/, "")
		.replace(/\s+/g, " ")
		.trim();
	let hash = 0x811c9dc5;
	for (let i = 0; i < normalized.length; i += 1) {
		hash ^= normalized.charCodeAt(i);
		hash = Math.imul(hash, 0x01000193);
	}
	const hex = (hash >>> 0).toString(16).padStart(8, "0");
	return `fp-${hex}`;
}

export function extractExcerpt(text: string, maxLength = 90): string {
	const cleaned = text
		.replace(/\s*\^[a-zA-Z0-9-]+\s*$/gm, "")
		.replace(/^\s{0,3}#{1,6}\s+/gm, "")
		.replace(/^\s*>\s?(?:\[![^\]]+\][+-]?\s*)?/gm, "")
		.replace(/^\s*[-*+]\s+(?:\[[ xX]\]\s+)?/gm, "")
		.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
		.replace(/\[\[([^\]]+)\]\]/g, "$1")
		.replace(/[*_`~]/g, "")
		.replace(/\s+/g, " ")
		.trim();

	if (cleaned.length <= maxLength) {
		return cleaned;
	}
	return `${cleaned.slice(0, Math.max(1, maxLength - 1)).trimEnd()}…`;
}

export function isReactableLine(
	lineText: string,
	inFrontmatter: boolean,
	inCodeFence: boolean,
): boolean {
	if (inFrontmatter || inCodeFence) {
		return false;
	}
	const trimmed = lineText.trim();
	if (!trimmed) {
		return false;
	}
	if (/^(`{3,}|~{3,})/.test(trimmed)) {
		return false;
	}
	if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
		return false;
	}
	return true;
}

export function findBlockEndLine(lines: string[], cursorLine: number): number {
	if (lines.length === 0) {
		return 0;
	}
	const clamped = Math.max(0, Math.min(cursorLine, lines.length - 1));
	const startTrimmed = lines[clamped].trim();
	if (!startTrimmed) {
		return clamped;
	}
	if (/^#{1,6}\s/.test(startTrimmed)) {
		return clamped;
	}

	let end = clamped;
	while (end + 1 < lines.length) {
		const nextTrimmed = lines[end + 1].trim();
		if (!nextTrimmed) {
			break;
		}
		if (/^#{1,6}\s/.test(nextTrimmed) || /^(`{3,}|~{3,})/.test(nextTrimmed)) {
			break;
		}
		if (/^\s*[-*+]\s/.test(lines[end + 1]) || /^\s*\d+\.\s/.test(lines[end + 1])) {
			if (end === clamped && (/^\s*[-*+]\s/.test(lines[clamped]) || /^\s*\d+\.\s/.test(lines[clamped]))) {
				break;
			}
			break;
		}
		end += 1;
	}
	return end;
}
