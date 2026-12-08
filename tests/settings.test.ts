import { describe, expect, it } from "vitest";
import {
	DEFAULT_QUICK_EMOJIS,
	DEFAULT_SETTINGS,
	mergeSettings,
	normalizeCustomImageFolder,
	normalizeSidecarPath,
	parseQuickEmojisInput,
} from "../src/core/settings";

describe("settings", () => {
	it("parses and deduplicates quick emojis with safe fallback", () => {
		expect(parseQuickEmojisInput("🔥, 💡 🔥  ⭐")).toEqual(["🔥", "💡", "⭐"]);
		expect(parseQuickEmojisInput("   ")).toEqual([...DEFAULT_QUICK_EMOJIS]);
	});

	it("merges partial or invalid settings safely", () => {
		const merged = mergeSettings({
			clickMode: "toggle",
			noteBarPosition: "invalid" as never,
			sidecarPath: "/data/reactions",
			neverModifyMarkdown: true,
			customImageFolder: "/_memes/",
		});

		expect(merged.clickMode).toBe("toggle");
		expect(merged.noteBarPosition).toBe(DEFAULT_SETTINGS.noteBarPosition);
		expect(merged.sidecarPath).toBe("data/reactions.json");
		expect(merged.neverModifyMarkdown).toBe(true);
		expect(merged.customImageFolder).toBe("_memes");
	});

	it("normalizes sidecar paths and custom image folders", () => {
		expect(normalizeSidecarPath("")).toBe(DEFAULT_SETTINGS.sidecarPath);
		expect(normalizeSidecarPath("  /data/reactions/  ")).toBe(
			"data/reactions.json",
		);
		expect(normalizeSidecarPath("/notes/custom.json/")).toBe(
			"notes/custom.json",
		);
		expect(normalizeCustomImageFolder("  /_memes/sub/  ")).toBe("_memes/sub");
		expect(normalizeCustomImageFolder("   ")).toBe("");
	});
});
