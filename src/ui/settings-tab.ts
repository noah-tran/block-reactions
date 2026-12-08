import { Notice, PluginSettingTab, Setting, type App } from "obsidian";
import { parseQuickEmojisInput } from "../core/settings";
import type BlockReactionsPlugin from "../main";
import type { ClickMode, NoteBarPosition } from "../types";

export class BlockReactionsSettingTab extends PluginSettingTab {
	private readonly plugin: BlockReactionsPlugin;

	constructor(app: App, plugin: BlockReactionsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl).setName("Behavior").setHeading();

		new Setting(containerEl)
			.setName("Pill click mode")
			.setDesc(
				"Counter mode increments on click (right-click or Shift+click decrements). Toggle mode switches between 1 and 0.",
			)
			.addDropdown((dropdown) => {
				dropdown.addOption("counter", "Counter (+1 on click)");
				dropdown.addOption("toggle", "Toggle (1 / 0)");
				dropdown.setValue(this.plugin.settings.clickMode);
				dropdown.onChange(async (value) => {
					this.plugin.settings.clickMode = value as ClickMode;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("Quick-react emojis")
			.setDesc("Space or comma separated emojis shown at the top of the picker.")
			.addText((text) => {
				text.setPlaceholder("🔥 💡 ❤️ ⭐ 🤔 ✅ 👀 📌");
				text.setValue(this.plugin.settings.quickEmojis.join(" "));
				text.onChange(async (value) => {
					this.plugin.settings.quickEmojis = parseQuickEmojisInput(value);
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl).setName("Appearance").setHeading();

		new Setting(containerEl)
			.setName("Note-level reaction bar")
			.setDesc("Show a reaction bar for the whole note in Live Preview and Reading View.")
			.addDropdown((dropdown) => {
				dropdown.addOption("bottom", "Bottom of note");
				dropdown.addOption("top", "Top of note");
				dropdown.addOption("hidden", "Hidden");
				dropdown.setValue(this.plugin.settings.noteBarPosition);
				dropdown.onChange(async (value) => {
					this.plugin.settings.noteBarPosition = value as NoteBarPosition;
					await this.plugin.saveSettings();
					this.plugin.refreshAllViews();
				});
			});

		new Setting(containerEl)
			.setName("Show quick-add button on active block")
			.setDesc("Display a subtle + button next to the active block in Live Preview and on hover in Reading View.")
			.addToggle((toggle) => {
				toggle.setValue(this.plugin.settings.showHoverAddButton);
				toggle.onChange(async (value) => {
					this.plugin.settings.showHoverAddButton = value;
					await this.plugin.saveSettings();
					this.plugin.refreshAllViews();
				});
			});

		new Setting(containerEl).setName("Storage & anchoring").setHeading();

		new Setting(containerEl)
			.setName("Reactions file path")
			.setDesc("Vault JSON file used to store reaction counts cleanly across devices.")
			.addText((text) => {
				text.setPlaceholder("_block-reactions.json");
				text.setValue(this.plugin.settings.sidecarPath);
				text.onChange(async (value) => {
					const trimmed = value.trim().replace(/^\/+|\/+$/g, "");
					this.plugin.settings.sidecarPath = trimmed
						? trimmed.endsWith(".json")
							? trimmed
							: `${trimmed}.json`
						: "_block-reactions.json";
					await this.plugin.saveSettings();
					await this.plugin.manager.reloadFromVault();
				});
			});

		new Setting(containerEl)
			.setName("Never modify Markdown files")
			.setDesc(
				"Use content fingerprints instead of appending ^block-id anchors to note lines.",
			)
			.addToggle((toggle) => {
				toggle.setValue(this.plugin.settings.neverModifyMarkdown);
				toggle.onChange(async (value) => {
					this.plugin.settings.neverModifyMarkdown = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl).setName("Custom images").setHeading();

		new Setting(containerEl)
			.setName("Custom image folder")
			.setDesc(
				"Optional vault folder (for example _memes/) containing PNG, JPG, GIF, or WebP images usable as reactions.",
			)
			.addText((text) => {
				text.setPlaceholder("_memes");
				text.setValue(this.plugin.settings.customImageFolder);
				text.onChange(async (value) => {
					this.plugin.settings.customImageFolder = value
						.trim()
						.replace(/^\/+|\/+$/g, "");
					await this.plugin.saveSettings();
					this.plugin.manager.rebuildCustomImageIndex();
				});
			});

		new Setting(containerEl).setName("Maintenance").setHeading();

		new Setting(containerEl)
			.setName("Clean up orphaned note entries")
			.setDesc("Remove reaction records pointing to notes that no longer exist in the vault.")
			.addButton((button) => {
				button.setButtonText("Clean up");
				button.buttonEl.addClass("mod-warning");
				button.onClick(() => {
					const removed = this.plugin.manager.pruneOrphanNotes();
					new Notice(
						removed > 0
							? `Removed ${removed} orphaned note entries.`
							: "No orphaned note entries found.",
					);
				});
			});
	}
}
