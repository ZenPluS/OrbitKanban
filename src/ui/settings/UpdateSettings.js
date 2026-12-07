// Application updates: the state UpdatesPanel, UpdateNotice and UpdateBadge draw, and the actions of the panel.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { UpdateRestartProgress } from './UpdateRestartProgress.jsx';

export class UpdateSettings extends Component {
  constructor(app) {
    super(app);
    this.adoptUpdateState = this.adoptUpdateState.bind(this);
  }
  // A detected update shows the top-bar badge and, until dismissed for that version, the notice above the views.
  updateAvailable() {
    const { supported, version, phase } = this.state.updateState;
    return !this.browserMode() && supported && Boolean(version) && !['idle', 'latest', 'installing'].includes(phase);
  }
  openUpdates = this.app.notifier.action(() => this.app.settings.withSavedSettings(() => { this.state.view = 4; this.state.settingsTab = 'updates'; this.app.shell.render(); this.$('#update-check').focus(); }, 'continue'));
  dismissUpdate = () => {
    this.state.dismissedUpdateVersions.add(this.state.updateState.version);
    this.app.view.refresh('chrome');
    this.$('#update-badge').focus({ preventScroll: true });
  };
  adoptUpdateState(state) {
    this.state.updateState = state;
    if (state.phase === 'error' && this.$('#update-restart-progress')) this.$('#modal').close();
    this.app.view.refresh('settings-updates', 'chrome');
  }
  #confirmInstall() {
    this.app.modal.confirmDialog("Install the downloaded update?", "OrbitKanban and browser access will close. Saved data will be backed up and kept. Save any open editors in browser tabs before continuing.", async () => {
      this.app.modal.openModal(createElement(UpdateRestartProgress));
      const modal = this.$('#modal');
      const preventCancel = event => event.preventDefault();
      modal.addEventListener('cancel', preventCancel);
      try {
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        this.adoptUpdateState(await this.workspaceApi.updates('install'));
      } catch (error) {
        modal.close();
        throw error;
      } finally { modal.removeEventListener('cancel', preventCancel); }
    }, undefined, { action: "Install and restart", tone: 'primary' });
  }
  check = this.app.notifier.action(async () => this.adoptUpdateState(await this.workspaceApi.updates('check')));
  download = this.app.notifier.action(async () => this.adoptUpdateState(await this.workspaceApi.updates('download')));
  install = this.app.notifier.action(() => this.app.settings.withSavedSettings(() => this.#confirmInstall(), 'continue'));
  changeAutoCheck = this.app.notifier.action(async event => {
    try { this.adoptUpdateState(await this.workspaceApi.updates('auto-check', event.target.checked)); }
    finally { this.app.view.refresh('settings-updates'); }
  });
  openReleases = this.app.notifier.action(() => this.workspaceApi.openLink(this.state.updateState.releaseUrl));
  createShortcut = this.app.notifier.action(async () => { if (await this.workspaceApi.createShortcut()) this.app.notifier.notify("Shortcut created. You can now pin it to the taskbar."); });
}
