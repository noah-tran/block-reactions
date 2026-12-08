import { describe, expect, it } from "vitest";
import {
	buildCustomImageIndex,
	slugifyImageShortcode,
} from "../src/core/custom-images";

describe("custom-images", () => {
	it("slugifies image basenames cleanly", () => {
		expect(slugifyImageShortcode("Party Parrot!")).toBe("party-parrot");
		expect(slugifyImageShortcode("   ")).toBe("image");
	});

	it("indexes folder-scoped images and resolves shortcode collisions", () => {
		const files = [
			{ path: "_memes/sub/doge.png", basename: "doge", extension: "png" },
			{ path: "_memes/doge.webp", basename: "doge", extension: "webp" },
			{ path: "_memes/readme.md", basename: "readme", extension: "md" },
			{ path: "other/cat.png", basename: "cat", extension: "png" },
		];

		const indexed = buildCustomImageIndex(files, "/_memes/");
		expect(indexed).toHaveLength(2);
		expect(indexed[0].shortcode).toBe("doge");
		expect(indexed[0].key).toBe("custom:doge");
		expect(indexed[1].shortcode).toBe("doge-2");
		expect(indexed[1].key).toBe("custom:doge-2");
	});
});
