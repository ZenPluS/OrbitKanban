// Settings page controller: starts a draft before every drawing, wires the panels still filled by their controllers and runs the page actions.
import { Component } from '../core/Component.js';

export class SettingsView extends Component {
  // Every full redraw starts a new draft, so SettingsPage draws the page again from scratch.
  generation = 0;
  // Markup of the panels their controllers still write; null until the theme and icons of the new draw are applied.
  sections = null;
  prepareSettings() {
    this.state.settingsDraft = structuredClone(this.state.data.settings);
    this.state.settingsBase = structuredClone(this.state.data.settings);
    this.state.settingsDraft.highlights ??= [];
    this.state.settingsDraft.tags ??= [];
    this.state.settingsDraft.taskFields ??= []; this.state.settingsDraft.issueFields ??= [];
    this.state.settingsDraft.taskColumns = this.configuredColumns('tasks', this.state.settingsDraft);
    this.state.settingsDraft.issueColumns = this.configuredColumns('issues', this.state.settingsDraft);
    this.state.settingsDirty = null;
    this.sections = null;
  }
  // Written outside React rendering: the font samples draw their cards with ViewRoot.markup.
  prepareSections() {
    this.sections = {
      fonts: this.app.fontSettings.fontSizePanel(), taskLayout: this.app.taskLayout.taskLayoutPanel(),
      customColumns: this.app.customColumns.customColumnsPanel(), transfer: this.app.transfer.transferPanel(), packs: this.app.packs.panel()
    };
    this.generation++;
  }
  // Runs after the page is drawn: the controllers fill and wire the parts they still draw as markup.
  wireSettings() {
    this.app.settings.showSettingsTab(this.state.settingsTab);
    this.app.optionLists.drawOptionLists(); this.app.themes.drawThemes(); this.app.fontSettings.wireFontSizes();
    this.app.packs.wire();
    this.app.columnEditor.columnEditor(this.$('#columns-editor'), this.state.settingsDraft.taskColumns, 'tasks', this.state.settingsDraft);
    this.app.customColumns.wireCustomColumns();
    // Native listeners also see events from markup that a handler replaced before the event reached the page.
    // For real input they measure before React handles the event at its root, so the React actions that change the draft measure again themselves.
    for (const type of ['input', 'change', 'click']) this.$('#settings-page').addEventListener(type, () => queueMicrotask(this.app.settings.refreshSettingsState));
    this.app.notifier.action(this.app.backups.loadBackupList)();
    this.app.transfer.wireTransfer();
  }
  save = this.app.notifier.action(async () => {
    await this.app.settings.saveSettings(); this.app.shell.rerenderPreservingView(); this.app.notifier.notify("Settings saved.");
  });
  discard = () => { this.app.shell.render(); this.app.notifier.notify("Changes discarded."); };
  deleteOrganization = () => this.app.modal.confirmDialog("Delete this organization?", "All its data, logo and settings will be deleted. Other organizations will not be changed. Export a backup first.", () => this.app.organizationManager.organizationAction('delete', { id: this.state.activeOrganizationId }));
  loadLogo = this.app.notifier.action(async event => {
    const logoFile = event.target, file = logoFile.files[0];
    if (!file) return;
    const draft = this.state.settingsDraft, current = () => logoFile.isConnected && this.state.settingsDraft === draft;
    this.app.logo.setStatus({ busy: true, result: this.t("Loading image…") });
    try {
      const { logo, palette } = await this.app.logo.processLogo(file);
      const cropped = await this.app.logo.cropLogo(logo, draft.logoShape ?? 'none');
      if (!current()) return;
      draft.logoSource = logo;
      draft.logo = cropped;
      let theme = draft.themes.find(theme => theme.id === 'organization-logo');
      if (!theme) {
        theme = { id: 'organization-logo', name: this.t("Theme from logo") };
        draft.themes.push(theme);
      }
      for (const [key] of this.app.themes.themeFields) theme[key] = palette[key];
      draft.themeId = theme.id;
      this.app.logo.setStatus({ result: this.t("Logo loaded and theme previewed. Save settings to keep them.") }); this.app.themes.drawThemes(); this.app.settings.refreshSettingsState();
    } catch (error) { if (current()) this.app.logo.setStatus({ result: this.t(error.message) }); throw error; }
    finally {
      logoFile.value = '';
      if (current()) this.app.logo.setStatus({ busy: false });
    }
  });
  removeLogo = () => { Object.assign(this.state.settingsDraft, { logo: '', logoSource: '', logoShape: 'none' }); this.app.logo.setStatus({ result: '' }); this.app.settings.refreshSettingsState(); };
  addTheme = () => {
    const theme = structuredClone(this.state.settingsDraft.themes.find(t => t.id === this.state.settingsDraft.themeId));
    theme.id = this.uid(); theme.name = this.t("My theme"); this.state.settingsDraft.themes.push(theme); this.state.settingsDraft.themeId = theme.id;
    this.state.themeQuery = ''; this.$('#theme-search').value = '';
    this.app.themes.drawThemes();
    this.$('#theme-name').focus(); this.$('#theme-name').select();
    this.app.settings.refreshSettingsState();
  };
  searchThemes = event => { this.state.themeQuery = event.target.value; this.app.themes.drawThemeChoices(); };
  resetColumns = () => { this.state.settingsDraft.taskColumns.splice(0, this.state.settingsDraft.taskColumns.length, ...this.configuredColumns('tasks', this.state.settingsDraft, [])); this.app.columnEditor.columnEditor(this.$('#columns-editor'), this.state.settingsDraft.taskColumns, 'tasks', this.state.settingsDraft); this.app.settings.refreshSettingsState(); };
  openBrowser = this.app.notifier.action(() => this.app.toolbar.openBrowserAccess());
  copyBrowserAccess = this.app.notifier.action(async () => {
    await this.workspaceApi.browserAccess('copy', this.state.activeOrganizationId);
    this.app.notifier.notify(this.browserMode() ? "Address copied to the clipboard." : "Access link copied to the clipboard.");
  });
  exportData = this.app.notifier.action(async () => { if (await this.workspaceApi.exportData()) this.app.notifier.notify("Backup exported."); });
  importData = this.app.notifier.action(async () => {
    const imported = await this.workspaceApi.importData();
    if (imported) { this.app.history.clearHistory(); this.state.columnFilters = { tasks: {}, issues: {} }; this.state.issueSearch = ''; this.app.shell.adoptSnapshot(imported); this.state.search = ''; this.state.statusFilter = ''; this.state.highlightFilter = ''; this.state.highlighter = ''; this.state.selectedTasks.clear(); this.state.showHidden = false; this.state.duplicatesOnly = false; this.state.issueDuplicatesOnly = false; this.state.activeSavedViewId = ''; this.state.sort = [{ key: 'releaseDate', direction: 'asc' }]; this.app.shell.render(); this.app.notifier.notify("Archive imported."); }
  });
  openFolder = this.app.notifier.action(() => this.workspaceApi.openDataFolder());
  clearData = () => this.app.modal.confirmDialog("Clear this workspace?", "All tasks, issue associations, groups and to-do cards in this organization will be deleted. Themes and settings will stay unchanged. Export a backup first to keep them.", async () => {
    await this.app.history.commit(next => { next.tasks = []; next.issues = []; next.groups = []; next.todos = []; }); this.app.shell.render(); this.app.notifier.notify("Workspace cleared.");
  });
  refreshBackups = this.app.notifier.action(this.app.backups.loadBackupList);
  restoreBackup = this.app.notifier.action(event => {
    const button = event.target.closest('[data-restore-backup]');
    if (button) this.app.backups.restoreDailyBackup(button.dataset.restoreBackup);
  });
}
