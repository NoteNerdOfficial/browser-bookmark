import { App, PluginSettingTab, Setting, type SettingDefinitionItem } from 'obsidian';
import type BrowserBookmarkPlugin from './main';
import type { BrowserBookmarkSettings, PaneType, RowDensity } from './types';

export class BrowserBookmarkSettingTab extends PluginSettingTab {
	plugin: BrowserBookmarkPlugin;

	constructor(app: App, plugin: BrowserBookmarkPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/** Declarative settings (1.13.0+): gets these into Obsidian's settings search. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Open bookmarks in',
				desc: "Where clicking a bookmark opens Obsidian's web viewer.",
				control: {
					type: 'dropdown',
					key: 'openIn',
					options: { tab: 'New tab', split: 'Split pane', window: 'New window' },
				},
			},
			{
				name: 'Intercept external links in notes',
				desc: 'Open external links clicked in your notes with the web viewer instead of your system browser.',
				control: { type: 'toggle', key: 'interceptLinks' },
			},
			{
				name: 'Row height',
				desc: 'How much vertical space each bookmark and folder takes up in the sidebar.',
				control: {
					type: 'dropdown',
					key: 'rowDensity',
					options: { compact: 'Compact', normal: 'Normal', spacious: 'Spacious' },
				},
			},
			{
				name: 'Warn when web viewer is off',
				desc: 'Show a notice in the sidebar while the web viewer core plugin is turned off, since bookmarks then open in your system browser. Desktop only.',
				control: { type: 'toggle', key: 'warnWebViewerDisabled' },
			},
			{
				name: 'Show favicons',
				desc:
					"Fetch each bookmark's real site icon from Google's favicon service. Turn off to always show a plain globe icon instead (no requests sent for your bookmarked domains).",
				control: { type: 'toggle', key: 'showFavicons' },
			},
			{
				name: 'Show ribbon icon',
				desc: 'Show a bookmark icon in the left ribbon to open the sidebar.',
				control: { type: 'toggle', key: 'showRibbonIcon' },
			},
			{
				name: 'Read later folder',
				desc:
					'Root-level folder that bookmarks saved from the companion browser extension land in, created automatically on first save. Leave blank to save to the root instead.',
				control: { type: 'text', key: 'readLaterFolderName', placeholder: 'Read Later' },
			},
			{
				type: 'group',
				heading: 'Support',
				items: [{ name: 'Buy me a coffee', desc: 'Browser Bookmark is free and built by one person. If it saves you time, a coffee helps keep it going.', render: renderCoffee }],
			},
		];
	}

	getControlValue(key: string): unknown {
		return this.plugin.store.settings[key as keyof BrowserBookmarkSettings];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		await this.plugin.store.updateSettings({ [key]: value });
		if (key === 'showRibbonIcon') this.plugin.updateRibbonIcon();
	}

	/**
	 * Fallback for Obsidian versions older than 1.13.0 (this plugin supports
	 * back to 1.8.3, when the Web Viewer core plugin shipped). Not called at
	 * all once getSettingDefinitions() above is available.
	 */
	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Open bookmarks in')
			.setDesc('Where clicking a bookmark opens Obsidian\'s web viewer.')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('tab', 'New tab')
					.addOption('split', 'Split pane')
					.addOption('window', 'New window')
					.setValue(this.plugin.store.settings.openIn)
					.onChange(async (value) => {
						await this.plugin.store.updateSettings({ openIn: value as PaneType });
					})
			);

		new Setting(containerEl)
			.setName('Intercept external links in notes')
			.setDesc('Open external links clicked in your notes with the web viewer instead of your system browser.')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.store.settings.interceptLinks).onChange(async (value) => {
					await this.plugin.store.updateSettings({ interceptLinks: value });
				})
			);

		new Setting(containerEl)
			.setName('Row height')
			.setDesc('How much vertical space each bookmark and folder takes up in the sidebar.')
			.addDropdown((dropdown) =>
				dropdown
					.addOption('compact', 'Compact')
					.addOption('normal', 'Normal')
					.addOption('spacious', 'Spacious')
					.setValue(this.plugin.store.settings.rowDensity)
					.onChange(async (value) => {
						await this.plugin.store.updateSettings({ rowDensity: value as RowDensity });
					})
			);

		new Setting(containerEl)
			.setName('Warn when web viewer is off')
			.setDesc(
				'Show a notice in the sidebar while the web viewer core plugin is turned off, since bookmarks then open in your system browser. Desktop only.'
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.store.settings.warnWebViewerDisabled).onChange(async (value) => {
					await this.plugin.store.updateSettings({ warnWebViewerDisabled: value });
				})
			);

		new Setting(containerEl)
			.setName('Show favicons')
			.setDesc(
				"Fetch each bookmark's real site icon from Google's favicon service. Turn off to always show a plain globe icon instead (no requests sent for your bookmarked domains)."
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.store.settings.showFavicons).onChange(async (value) => {
					await this.plugin.store.updateSettings({ showFavicons: value });
				})
			);

		new Setting(containerEl)
			.setName('Show ribbon icon')
			.setDesc('Show a bookmark icon in the left ribbon to open the sidebar.')
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.store.settings.showRibbonIcon).onChange(async (value) => {
					await this.plugin.store.updateSettings({ showRibbonIcon: value });
					this.plugin.updateRibbonIcon();
				})
			);

		new Setting(containerEl)
			.setName('Read later folder')
			.setDesc(
				'Root-level folder that bookmarks saved from the companion browser extension land in, created automatically on first save. Leave blank to save to the root instead.'
			)
			.addText((text) =>
				text
					.setPlaceholder('Read Later')
					.setValue(this.plugin.store.settings.readLaterFolderName)
					.onChange(async (value) => {
						await this.plugin.store.updateSettings({ readLaterFolderName: value });
					})
			);

		new Setting(containerEl).setName('Support').setHeading();
		renderCoffee(new Setting(containerEl));
	}
}

/** Support row: shared by display() and getSettingDefinitions(). */
function renderCoffee(setting: Setting): void {
	setting
		.setName('Buy me a coffee')
		.setDesc('Browser Bookmark is free and built by one person. If it saves you time, a coffee helps keep it going.')
		.addButton((btn) =>
			btn.setButtonText('Buy me a coffee').onClick(() => {
				window.open('https://buymeacoffee.com/notenerd', '_blank');
			})
		);
}
