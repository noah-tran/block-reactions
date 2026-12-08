import { describe, expect, it } from "vitest";
import {
	applyReactionClick,
	createEmptyStore,
	decrementOrRemoveReaction,
	getBlockReactions,
	makeCustomKey,
	makeEmojiKey,
	migrateNotePath,
	parseReactionKey,
	parseStoreJson,
	queryReactedBlocks,
	removeNoteReactions,
	serializeStoreJson,
} from "../src/core/store";

describe("store", () => {
	it("roundtrips valid store JSON and ignores malformed input", () => {
		expect(parseStoreJson("not-json")).toEqual(createEmptyStore());
		const data = createEmptyStore();
		applyReactionClick(
			data,
			"notes/a.md",
			"br-1",
			makeEmojiKey("🔥"),
			"counter",
			{ excerpt: "Great point", lineHint: 3, now: 100 },
		);
		const parsed = parseStoreJson(serializeStoreJson(data));
		expect(parsed).toEqual(data);
	});

	it("handles counter vs toggle click modes and decrements cleanly", () => {
		const data = createEmptyStore();
		const key = makeEmojiKey("💡");

		applyReactionClick(data, "a.md", "br-1", key, "counter", {
			excerpt: "Idea",
			lineHint: 2,
			now: 10,
		});
		applyReactionClick(data, "a.md", "br-1", key, "counter", {
			excerpt: "Idea",
			lineHint: 2,
			now: 20,
		});
		expect(getBlockReactions(data, "a.md", "br-1")[0].entry.count).toBe(2);

		decrementOrRemoveReaction(data, "a.md", "br-1", key, 30);
		expect(getBlockReactions(data, "a.md", "br-1")[0].entry.count).toBe(1);

		decrementOrRemoveReaction(data, "a.md", "br-1", key, 40);
		expect(data.notes["a.md"]).toBeUndefined();

		applyReactionClick(data, "b.md", "br-2", key, "toggle", {
			excerpt: "Toggle",
			lineHint: 1,
			now: 50,
		});
		expect(getBlockReactions(data, "b.md", "br-2")[0].entry.count).toBe(1);
		applyReactionClick(data, "b.md", "br-2", key, "toggle", {
			excerpt: "Toggle",
			lineHint: 1,
			now: 60,
		});
		expect(data.notes["b.md"]).toBeUndefined();
	});

	it("migrates on rename, removes on delete, and queries explorer items", () => {
		const data = createEmptyStore();
		applyReactionClick(
			data,
			"folder/old.md",
			"br-1",
			makeEmojiKey("🔥"),
			"counter",
			{ excerpt: "Alpha insight", lineHint: 4, now: 100 },
		);
		applyReactionClick(
			data,
			"other/b.md",
			"br-2",
			makeCustomKey("doge"),
			"counter",
			{ excerpt: "Beta quote", lineHint: 8, now: 200 },
		);
		applyReactionClick(
			data,
			"other/b.md",
			"br-2",
			makeCustomKey("doge"),
			"counter",
			{ excerpt: "Beta quote", lineHint: 8, now: 205 },
		);

		expect(migrateNotePath(data, "folder/old.md", "folder/new.md")).toBe(true);
		expect(data.notes["folder/old.md"]).toBeUndefined();

		const byCount = queryReactedBlocks(data, { sort: "count-desc" });
		expect(byCount).toHaveLength(2);
		expect(byCount[0].notePath).toBe("other/b.md");
		expect(byCount[0].totalCount).toBe(2);

		const filtered = queryReactedBlocks(data, {
			reactionKey: makeEmojiKey("🔥"),
			query: "alpha",
			sort: "recent-desc",
		});
		expect(filtered).toHaveLength(1);
		expect(filtered[0].notePath).toBe("folder/new.md");

		expect(parseReactionKey(makeCustomKey("doge"))).toEqual({
			kind: "custom",
			shortcode: "doge",
		});

		expect(removeNoteReactions(data, "folder/new.md")).toBe(true);
		expect(data.notes["folder/new.md"]).toBeUndefined();
	});
});
