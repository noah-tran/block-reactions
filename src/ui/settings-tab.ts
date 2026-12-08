import {
	Notice,
	PluginSettingTab,
	Setting,
	type App,
	type SettingDefinitionItem,
} from "obsidian";
import {
	DEFAULT_QUICK_EMOJIS,
	DEFAULT_SETTINGS,
	normalizeCustomImageFolder,
	normalizeSidecarPath,
	parseQuickEmojisInput,
} from "../core/settings";
import type BlockReactionsPlugin from "../main";
import type { ClickMode, NoteBarPosition } from "../types";

export class BlockReactionsSettingTab extends PluginSettingTab {
	private readonly plugin: BlockReactionsPlugin;

	constructor(app: App, plugin: BlockReactionsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				type: "group",
				heading: "Behavior",
				items: [
					{
						name: "Pill click mode",
						desc: "Counter mode increments on click (right-click or Shift+click decrements). Toggle mode switches between 1 and 0.",
						control: {
							type: "dropdown",
							key: "clickMode",
							defaultValue: DEFAULT_SETTINGS.clickMode,
							options: {
								counter: "Counter (+1 on click)",
								toggle: "Toggle (1 / 0)",
							},
						},
					},
					{
						name: "Quick-react emojis",
						desc: "Space or comma separated emojis shown at the top of the picker.",
						control: {
							type: "text",
							key: "quickEmojis",
							defaultValue: DEFAULT_QUICK_EMOJIS.join(" "),
							placeholder: "🔥 💡 ❤️ ⭐ 🤔 ✅ 👀 📌",
						},
					},
				],
			},
			{
				type: "group",
				heading: "Appearance",
				items: [
					{
						name: "Note-level reaction bar",
						desc: "Show a reaction bar for the whole note in Live Preview and Reading View.",
						control: {
							type: "dropdown",
							key: "noteBarPosition",
							defaultValue: DEFAULT_SETTINGS.noteBarPosition,
							options: {
								bottom: "Bottom of note",
								top: "Top of note",
								hidden: "Hidden",
							},
						},
					},
					{
						name: "Show quick-add button on active block",
						desc: "Display a subtle + button next to the active block in Live Preview and on hover in Reading View.",
						control: {
							type: "toggle",
							key: "showHoverAddButton",
							defaultValue: DEFAULT_SETTINGS.showHoverAddButton,
						},
					},
				],
			},
			{
				type: "group",
				heading: "Storage & anchoring",
				items: [
					{
						name: "Reactions file path",
						desc: "Vault JSON file used to store reaction counts cleanly across devices.",
						control: {
							type: "text",
							key: "sidecarPath",
							defaultValue: DEFAULT_SETTINGS.sidecarPath,
							placeholder: "_block-reactions.json",
						},
					},
					{
						name: "Never modify Markdown files",
						desc: "Use content fingerprints instead of appending ^block-id anchors to note lines.",
						control: {
							type: "toggle",
							key: "neverModifyMarkdown",
							defaultValue: DEFAULT_SETTINGS.neverModifyMarkdown,
						},
					},
				],
			},
			{
				type: "group",
				heading: "Custom images",
				items: [
					{
						name: "Custom image folder",
						desc: "Optional vault folder (for example _memes/) containing PNG, JPG, GIF, or WebP images usable as reactions.",
						control: {
							type: "folder",
							key: "customImageFolder",
							defaultValue: DEFAULT_SETTINGS.customImageFolder,
							placeholder: "_memes",
						},
					},
				],
			},
			{
				type: "group",
				heading: "Maintenance",
				items: [
					{
						name: "Clean up orphaned note entries",
						desc: "Remove reaction records pointing to notes that no longer exist in the vault.",
						render: (setting) => {
							setting.addButton((button) => {
								button.setButtonText("Clean up");
								button.buttonEl.addClass("mod-warning");
								button.onClick(() => {
									this.runCleanupOrphanNotes();
								});
							});
						},
					},
				],
			},
		];
	}

	getControlValue(key: string): unknown {
		switch (key) {
			case "clickMode":
				return this.plugin.settings.clickMode;
			case "quickEmojis":
				return this.plugin.settings.quickEmojis.join(" ");
			case "noteBarPosition":
				return this.plugin.settings.noteBarPosition;
			case "showHoverAddButton":
				return this.plugin.settings.showHoverAddButton;
			case "sidecarPath":
				return this.plugin.settings.sidecarPath;
			case "neverModifyMarkdown":
				return this.plugin.settings.neverModifyMarkdown;
			case "customImageFolder":
				return this.plugin.settings.customImageFolder;
			default:
				return undefined;
		}
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		switch (key) {
			case "clickMode":
				if (value === "counter" || value === "toggle") {
					this.plugin.settings.clickMode = value;
					await this.plugin.saveSettings();
				}
				break;
			case "quickEmojis":
				this.plugin.settings.quickEmojis = parseQuickEmojisInput(
					typeof value === "string" ? value : "",
				);
				await this.plugin.saveSettings();
				break;
			case "noteBarPosition":
				if (value === "top" || value === "bottom" || value === "hidden") {
					this.plugin.settings.noteBarPosition = value;
					await this.plugin.saveSettings();
					this.plugin.refreshAllViews();
				}
				break;
			case "showHoverAddButton":
				this.plugin.settings.showHoverAddButton = Boolean(value);
				await this.plugin.saveSettings();
				this.plugin.refreshAllViews();
				break;
			case "sidecarPath":
				this.plugin.settings.sidecarPath = normalizeSidecarPath(
					typeof value === "string" ? value : "",
				);
				await this.plugin.saveSettings();
				await this.plugin.manager.reloadFromVault();
				break;
			case "neverModifyMarkdown":
				this.plugin.settings.neverModifyMarkdown = Boolean(value);
				await this.plugin.saveSettings();
				break;
			case "customImageFolder":
				this.plugin.settings.customImageFolder = normalizeCustomImageFolder(
					typeof value === "string" ? value : "",
				);
				await this.plugin.saveSettings();
				this.plugin.manager.rebuildCustomImageIndex();
				break;
			default:
				break;
		}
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
					this.plugin.settings.sidecarPath = normalizeSidecarPath(value);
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
					this.plugin.settings.customImageFolder =
						normalizeCustomImageFolder(value);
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
					this.runCleanupOrphanNotes();
				});
			});
	}

	private runCleanupOrphanNotes(): void {
		const removed = this.plugin.manager.pruneOrphanNotes();
		new Notice(
			removed > 0
				? `Removed ${removed} orphaned note entries.`
				: "No orphaned note entries found.",
		);
	}
}
