// Organization export and import.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { OrganizationTransfer } from '../shared.js';
import { OrganizationTransferPanel } from './OrganizationTransferPanel.jsx';
import { OrganizationImportDialog } from './OrganizationImportDialog.jsx';

export class TransferPanel extends Component {
  exportKinds = [['themes', 'palette', "Export themes"], ['settings', 'settings', "Export settings"], ['data', 'tasks', "Export data"], ['organization', 'database', "Export everything"]];
  #exportedMessages = { themes: "Themes exported:", settings: "Settings exported:", data: "Data exported:", organization: "Organization exported:" };
  fillText = (text, ...values) => values.reduce((result, value, index) => result.replaceAll(`{${index}}`, value), this.t(text));
  transferPanel() { return this.app.view.markup(createElement(OrganizationTransferPanel)); }
  wireTransfer() { this.app.view.refresh('settings-transfer'); }
  exportOrganization = kind => this.app.notifier.action(() => this.app.settings.withSavedSettings(async () => {
    const result = await this.workspaceApi.exportOrganization(this.state.activeOrganizationId, kind);
    if (result) this.app.notifier.notify(this.#exportedMessages[kind], false, result.fileName);
  }, 'transfer'))();
  chooseImportFile = () => this.app.notifier.action(() => this.app.settings.withSavedSettings(() => {
    const input = this.$('#organization-file');
    input.value = '';
    input.click();
  }, 'transfer'))();
  readImportFile = event => this.app.notifier.action(async () => {
    const input = event.target, file = input.files[0];
    if (!file) return;
    input.value = '';
    if (file.size > 32 * 1024 * 1024) throw new Error(this.t("This file is too large to be an OrbitKanban export."));
    this.app.modal.openModal(createElement(OrganizationImportDialog, { file: OrganizationTransfer.parseOrganizationFile(await file.text()) }));
  })();
  importOrganization = (event, file, options, name) => this.app.notifier.action(async () => {
    event.preventDefault();
    if (name !== false) {
      name = name.trim();
      if (!name || name.length > 100) throw new Error(this.t("Invalid organization name."));
      await this.app.organizationManager.organizationAction('import', { name, data: OrganizationTransfer.importedOrganizationData(file, options, this.state.data.settings.language) });
      this.$('#modal').close();
      this.app.notifier.notify("Organization imported.");
      return;
    }
    await this.app.history.commit(next => {
      const imported = OrganizationTransfer.applyOrganizationImport(next, file, options);
      next.settings = imported.settings; next.tasks = imported.tasks; next.issues = imported.issues; next.groups = imported.groups; next.todos = imported.todos;
    });
    this.state.statusFilter = '';
    this.$('#modal').close(); this.app.shell.render(); this.app.notifier.notify("Import completed.");
  })();
}