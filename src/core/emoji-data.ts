import type { EmojiItem } from "../types";

function entry(
	emoji: string,
	name: string,
	category: string,
	keywords: string[],
): EmojiItem {
	return {
		emoji,
		key: `emoji:${emoji}`,
		name,
		category,
		keywords,
	};
}

export const EMOJI_CATALOG: readonly EmojiItem[] = [
	// Signals & PKM
	entry("🔥", "Fire", "Signals", ["hot", "insight", "resonance", "popular"]),
	entry("💡", "Light bulb", "Signals", ["idea", "aha", "insight", "tip"]),
	entry("⭐", "Star", "Signals", ["favorite", "important", "highlight", "best"]),
	entry("📌", "Pushpin", "Signals", ["pin", "remember", "anchor", "keep"]),
	entry("🎯", "Bullseye", "Signals", ["goal", "target", "accurate", "focus"]),
	entry("⚡", "Lightning", "Signals", ["fast", "energy", "spark", "quick"]),
	entry("💎", "Gem", "Signals", ["evergreen", "valuable", "treasure", "rare"]),
	entry("🔑", "Key", "Signals", ["unlock", "core", "essential", "secret"]),
	entry("🧠", "Brain", "Signals", ["think", "mental", "knowledge", "smart"]),
	entry("🔖", "Bookmark", "Signals", ["save", "mark", "reference", "later"]),
	entry("🧲", "Magnet", "Signals", ["draw", "hook", "memorable"]),
	entry("🧭", "Compass", "Signals", ["direction", "guide", "north"]),

	// Status & Review
	entry("✅", "Check mark", "Status", ["done", "verified", "approved", "yes"]),
	entry("👀", "Eyes", "Status", ["review", "look", "watch", "check"]),
	entry("🤔", "Thinking", "Status", ["question", "unsure", "ponder", "hmm"]),
	entry("❓", "Question", "Status", ["open", "unknown", "ask", "why"]),
	entry("❗", "Exclamation", "Status", ["alert", "urgent", "important"]),
	entry("⚠️", "Warning", "Status", ["caution", "risk", "careful", "bug"]),
	entry("🚧", "Construction", "Status", ["wip", "draft", "todo", "incomplete"]),
	entry("⏳", "Hourglass", "Status", ["waiting", "pending", "time", "slow"]),
	entry("🔄", "Refresh", "Status", ["iterate", "revisit", "sync", "repeat"]),
	entry("🧪", "Test tube", "Status", ["experiment", "test", "hypothesis", "lab"]),
	entry("🐛", "Bug", "Status", ["issue", "defect", "fix", "error"]),
	entry("🛡️", "Shield", "Status", ["safe", "security", "protect", "guard"]),
	entry("🔒", "Locked", "Status", ["private", "secure", "frozen"]),
	entry("🗑️", "Wastebasket", "Status", ["delete", "prune", "archive", "drop"]),

	// Reactions & Emotion
	entry("❤️", "Red heart", "Reactions", ["love", "like", "favorite", "care"]),
	entry("👍", "Thumbs up", "Reactions", ["agree", "approve", "good", "plus"]),
	entry("👎", "Thumbs down", "Reactions", ["disagree", "no", "bad"]),
	entry("🙌", "Raising hands", "Reactions", ["celebrate", "hooray", "praise"]),
	entry("👏", "Clapping", "Reactions", ["applause", "bravo", "nice"]),
	entry("🎉", "Party popper", "Reactions", ["launch", "ship", "win", "celebrate"]),
	entry("🚀", "Rocket", "Reactions", ["ship", "launch", "fast", "growth"]),
	entry("💯", "100", "Reactions", ["perfect", "agree", "full", "score"]),
	entry("🤯", "Mind blown", "Reactions", ["wow", "amazing", "shocked"]),
	entry("😂", "Joy", "Reactions", ["laugh", "funny", "lol"]),
	entry("😅", "Sweat smile", "Reactions", ["phew", "awkward", "relief"]),
	entry("🥹", "Holding back tears", "Reactions", ["touched", "grateful", "aww"]),
	entry("😢", "Sad", "Reactions", ["cry", "hurt", "down"]),
	entry("😡", "Angry", "Reactions", ["frustrated", "mad", "annoyed"]),
	entry("😴", "Sleeping", "Reactions", ["tired", "boring", "rest"]),
	entry("🫡", "Salute", "Reactions", ["respect", "aye", "roger"]),
	entry("🤝", "Handshake", "Reactions", ["deal", "agree", "collab"]),
	entry("🙏", "Folded hands", "Reactions", ["thanks", "please", "grateful"]),

	// Work & Writing
	entry("📝", "Memo", "Work", ["note", "write", "draft", "edit"]),
	entry("📚", "Books", "Work", ["read", "study", "source", "literature"]),
	entry("📖", "Open book", "Work", ["reading", "quote", "chapter"]),
	entry("✍️", "Writing hand", "Work", ["author", "essay", "prose"]),
	entry("🔗", "Link", "Work", ["connect", "reference", "backlink"]),
	entry("📎", "Paperclip", "Work", ["attach", "file", "artifact"]),
	entry("🗂️", "Card dividers", "Work", ["organize", "index", "folder"]),
	entry("📅", "Calendar", "Work", ["date", "schedule", "deadline"]),
	entry("⏱️", "Stopwatch", "Work", ["timer", "speed", "duration"]),
	entry("💻", "Laptop", "Work", ["code", "dev", "computer"]),
	entry("⚙️", "Gear", "Work", ["config", "settings", "system"]),
	entry("🔨", "Hammer", "Work", ["build", "tool", "craft"]),
	entry("🎨", "Palette", "Work", ["design", "art", "ui", "style"]),
	entry("📸", "Camera", "Work", ["screenshot", "photo", "capture"]),
	entry("🎧", "Headphones", "Work", ["audio", "podcast", "music", "focus"]),
	entry("💬", "Speech balloon", "Work", ["comment", "quote", "discuss"]),

	// Nature & Mood
	entry("🌱", "Seedling", "Mood", ["seed", "new", "grow", "fleeting"]),
	entry("🌿", "Herb", "Mood", ["growing", "calm", "nature"]),
	entry("🌳", "Tree", "Mood", ["mature", "evergreen", "deep"]),
	entry("☀️", "Sun", "Mood", ["morning", "bright", "happy"]),
	entry("🌙", "Moon", "Mood", ["night", "evening", "dream"]),
	entry("🌊", "Wave", "Mood", ["flow", "ocean", "calm"]),
	entry("☕", "Coffee", "Mood", ["break", "morning", "cafe"]),
	entry("🍵", "Tea", "Mood", ["calm", "focus", "matcha"]),
	entry("🏆", "Trophy", "Mood", ["win", "award", "milestone"]),
	entry("🎵", "Musical note", "Mood", ["song", "melody", "vibe"]),
];

export function searchEmojis(query: string): EmojiItem[] {
	const trimmed = query.trim().toLowerCase();
	if (!trimmed) {
		return [...EMOJI_CATALOG];
	}
	return EMOJI_CATALOG.filter(
		(item) =>
			item.emoji.includes(trimmed) ||
			item.name.toLowerCase().includes(trimmed) ||
			item.category.toLowerCase().includes(trimmed) ||
			item.keywords.some((kw) => kw.includes(trimmed)),
	);
}
