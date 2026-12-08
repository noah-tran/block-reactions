import { setIcon } from "obsidian";
import { parseReactionKey } from "../core/store";
import type { ReactionEntry } from "../types";
import type { ReactionManager } from "../vault/reaction-manager";

export interface PillRenderOptions {
	reactions: Array<{ key: string; entry: ReactionEntry }>;
	manager: ReactionManager;
	showAddButton: boolean;
	addButtonAlwaysVisible?: boolean;
	onPillClick: (reactionKey: string) => void;
	onPillDecrement: (reactionKey: string) => void;
	onAddClick: () => void;
}

export function renderReactionPills(
	containerEl: HTMLElement,
	options: PillRenderOptions,
): void {
	containerEl.empty();

	for (const { key, entry } of options.reactions) {
		const pill = containerEl.createEl("button", {
			cls: "br-pill",
			attr: {
				type: "button",
				"aria-label": `Reaction ${key}, count ${entry.count}`,
				title: "Click to react · Right-click or Shift+click to remove",
			},
		});

		const parsed = parseReactionKey(key);
		if (parsed.kind === "emoji") {
			pill.createSpan({ cls: "br-pill-emoji", text: parsed.value });
		} else {
			const url = options.manager.resolveCustomImageUrl(parsed.shortcode);
			if (url) {
				pill.createEl("img", {
					cls: "br-pill-img",
					attr: {
						src: url,
						alt: parsed.shortcode,
						loading: "lazy",
					},
				});
			} else {
				pill.createSpan({
					cls: "br-pill-fallback",
					text: `:${parsed.shortcode}:`,
				});
			}
		}

		pill.createSpan({
			cls: "br-pill-count",
			text: String(entry.count),
		});

		pill.addEventListener("click", (evt) => {
			evt.preventDefault();
			evt.stopPropagation();
			if (evt.shiftKey) {
				options.onPillDecrement(key);
			} else {
				options.onPillClick(key);
			}
		});

		pill.addEventListener("contextmenu", (evt) => {
			evt.preventDefault();
			evt.stopPropagation();
			options.onPillDecrement(key);
		});
	}

	if (options.showAddButton) {
		const addBtn = containerEl.createEl("button", {
			cls: options.addButtonAlwaysVisible
				? "br-add-btn br-add-btn-visible"
				: "br-add-btn",
			attr: {
				type: "button",
				"aria-label": "Add reaction",
				title: "Add reaction",
			},
		});
		setIcon(addBtn, "plus");
		addBtn.addEventListener("click", (evt) => {
			evt.preventDefault();
			evt.stopPropagation();
			options.onAddClick();
		});
	}
}
