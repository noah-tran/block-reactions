import { describe, expect, it } from "vitest";
import {
	appendBlockIdToLine,
	computeContentFingerprint,
	extractBlockId,
	extractExcerpt,
	findBlockEndLine,
	generateBlockId,
	isReactableLine,
} from "../src/core/anchoring";

describe("anchoring", () => {
	it("extracts and appends ^block-id cleanly without duplicating", () => {
		expect(extractBlockId("Hello world ^br-123456")).toBe("br-123456");
		expect(extractBlockId("No block id here")).toBeNull();
		expect(appendBlockIdToLine("Hello world  ", "br-abc123")).toBe(
			"Hello world ^br-abc123",
		);
		expect(
			appendBlockIdToLine("Already anchored ^existing-1", "br-abc123"),
		).toBe("Already anchored ^existing-1");
	});

	it("generates collision-free br-xxxxxx IDs", () => {
		const existing = new Set(["br-aaaaaa"]);
		let calls = 0;
		const id = generateBlockId(existing, () => {
			calls += 1;
			return calls <= 6 ? 0 : 0.5;
		});
		expect(id.startsWith("br-")).toBe(true);
		expect(existing.has(id)).toBe(false);
	});

	it("computes stable fingerprints ignoring trailing block IDs and extra whitespace", () => {
		const fp1 = computeContentFingerprint("  Key   insight here  ");
		const fp2 = computeContentFingerprint("Key insight here ^br-111222");
		expect(fp1).toMatch(/^fp-[0-9a-f]{8}$/);
		expect(fp1).toBe(fp2);
	});

	it("extracts clean excerpts from headings, callouts, and wikilinks", () => {
		expect(extractExcerpt("## [[Design|System Design]] *notes* ^br-1")).toBe(
			"System Design notes",
		);
		expect(extractExcerpt("> [!NOTE] Important detail")).toBe(
			"Important detail",
		);
		expect(extractExcerpt("a".repeat(120), 20).length).toBe(20);
	});

	it("identifies reactable lines and block end lines", () => {
		expect(isReactableLine("Paragraph", false, false)).toBe(true);
		expect(isReactableLine("   ", false, false)).toBe(false);
		expect(isReactableLine("title: Test", true, false)).toBe(false);
		expect(isReactableLine("const x = 1;", false, true)).toBe(false);
		expect(isReactableLine("---", false, false)).toBe(false);

		const lines = [
			"First line of paragraph",
			"Second line of paragraph",
			"",
			"# Next heading",
		];
		expect(findBlockEndLine(lines, 0)).toBe(1);
		expect(findBlockEndLine(lines, 3)).toBe(3);
	});
});
