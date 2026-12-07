// Organization switching, creation and management; OrganizationsPanel draws the creation form and its logo.
import { Component } from '../core/Component.js';

export class OrganizationManager extends Component {
  constructor(app) {
    super(app);
    this.openOrganizationSettings = this.openOrganizationSettings.bind(this);
  }
  async organizationAction(operation, payload) {
    if (this.state.saving || this.state.organizationBusy) throw new Error(this.t("A save is in progress. Please try again in a moment."));
    this.state.organizationBusy = true;
    this.app.view.refresh('chrome', 'topbar');
    try {
      this.app.shell.adoptSnapshot(await this.workspaceApi.organization(operation, payload, this.state.activeOrganizationId));
      this.state.search = ''; this.state.statusFilter = ''; this.state.highlightFilter = ''; this.state.highlighter = ''; this.state.selectedTasks.clear(); this.state.showHidden = false; this.state.duplicatesOnly = false; this.state.issueDuplicatesOnly = false; this.state.activeSavedViewId = ''; this.state.sort = [{ key: 'releaseDate', direction: 'asc' }];
      this.app.shell.render();
    } finally { this.state.organizationBusy = false; this.app.view.refresh('chrome', 'topbar'); this.app.shell.flushPendingChange(); }
  }
  openOrganizationSettings() {
    this.state.view = 4;
    this.state.settingsTab = 'organizations';
    this.app.shell.render();
    this.$('#create-organization-section').open = true;
    this.$('#organizations-panel').scrollIntoView({ block: 'start' });
  }
  #creation = null;
  // Logo chosen for the organization being created in the settings draft, with its theme colors and loading message.
  creation() {
    const creation = this.#creation;
    return creation?.draft === this.state.settingsDraft ? creation : { draft: this.state.settingsDraft, logo: '', palette: undefined, busy: false, result: '' };
  }
  #setCreation(changes) {
    this.#creation = { ...this.creation(), ...changes };
    this.app.view.refresh('settings-organizations');
  }
  chooseCreationLogo = this.app.notifier.action(async event => {
    const fileInput = event.target, file = fileInput.files[0], draft = this.state.settingsDraft;
    if (!file) return;
    this.#setCreation({ busy: true, result: this.t("Loading image…") });
    try {
      const processed = await this.app.logo.processLogo(file);
      if (!fileInput.isConnected || this.state.settingsDraft !== draft) return;
      this.#setCreation({ logo: processed.logo, palette: processed.palette, result: this.t("Logo ready: the theme will be applied to the new organization.") });
    } catch (error) { if (fileInput.isConnected && this.state.settingsDraft === draft) this.#setCreation({ result: this.t(error.message) }); throw error; }
    finally {
      fileInput.value = '';
      if (fileInput.isConnected && this.state.settingsDraft === draft) this.#setCreation({ busy: false });
    }
  });
  clearCreationLogo = () => this.#setCreation({ logo: '', palette: undefined, result: '' });
  createOrganization = this.app.notifier.action(async event => {
    event.preventDefault();
    const { logo, palette, busy } = this.creation();
    if (busy) throw new Error(this.t("Loading image…"));
    const fields = new FormData(event.target);
    const payload = { name: fields.get('name').trim(), language: fields.get('language'), logo, palette, demo: fields.has('demo') };
    await this.app.settings.withSavedSettings(async () => {
      await this.organizationAction('create', payload);
      this.app.notifier.notify("Organization created.");
    });
  });
  // The menu stays on the open organization until the switch is saved; it is controlled by the state.
  switchOrganization = this.app.notifier.action(async event => {
    const id = event.target.value;
    await this.app.settings.withSavedSettings(() => this.organizationAction('switch', { id }));
  });
  manageOrganizations = this.app.notifier.action(() => this.app.settings.withSavedSettings(this.openOrganizationSettings, 'continue'));
  install() {
    this.$('#content').addEventListener('dblclick', event => {
      if (event.button !== 0 || this.$('#modal').open || event.target.closest('button, a, input, select, textarea, [contenteditable], .select-cell')) return;
      const row = event.target.closest('tr[data-task-row], tr[data-issue-row]');
      if (!row) return;
      if (this.state.view === 0 && !this.state.highlighter && row.dataset.taskRow) {
        const task = this.state.data.tasks.find(item => item.id === row.dataset.taskRow);
        if (task) { event.preventDefault(); this.app.taskDialog.taskDialog(task); }
      } else if (this.state.view === 1 && row.dataset.issueRow) {
        const issue = this.state.data.issues.find(item => item.id === row.dataset.issueRow);
        if (issue) { event.preventDefault(); this.app.issues.issueDialog(issue); }
      }
    });
  }
}
