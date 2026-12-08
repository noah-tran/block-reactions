import type { CustomImageItem } from "../types";
import { makeCustomKey } from "./store";

export const CUSTOM_IMAGE_EXTENSIONS = new Set([
	"png",
	"jpg",
	"jpeg",
	"gif",
	"webp",
]);

export interface FileLike {
	path: string;
	basename: string;
	extension: string;
}

export function slugifyImageShortcode(basename: string): string {
	const slug = basename
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9_-]+/g, "-")
		.replace(/^-+|-+$/g, "");
	return slug || "image";
}

export function buildCustomImageIndex(
	files: readonly FileLike[],
	folderPath: string,
): CustomImageItem[] {
	const normalizedFolder = folderPath.trim().replace(/^\/+|\/+$/g, "");
	if (!normalizedFolder) {
		return [];
	}
	const prefix = `${normalizedFolder}/`;

	const matching = files
		.filter(
			(file) =>
				file.path.startsWith(prefix) &&
				CUSTOM_IMAGE_EXTENSIONS.has(file.extension.toLowerCase()),
		)
		.sort((a, b) => a.path.localeCompare(b.path));

	const usedShortcodes = new Set<string>();
	const items: CustomImageItem[] = [];

	for (const file of matching) {
		const base = slugifyImageShortcode(file.basename);
		let shortcode = base;
		if (usedShortcodes.has(shortcode)) {
			let suffix = 2;
			while (usedShortcodes.has(`${base}-${suffix}`)) {
				suffix += 1;
			}
			shortcode = `${base}-${suffix}`;
		}
		usedShortcodes.add(shortcode);
		items.push({
			shortcode,
			key: makeCustomKey(shortcode),
			path: file.path,
			basename: file.basename,
		});
	}

	return items;
}
