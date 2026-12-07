// Portable file attachments for individual tasks.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { AttachmentManager } from './AttachmentManager.jsx';

export class TaskAttachments extends Component {
  static EXTENSIONS = ['txt', 'json', 'pdf', 'docx', 'pptx', 'csv', 'html', 'js', 'sql', 'xlsx'];
  static MAX_FILE_BYTES = 100 * 1024 * 1024;
  #counts = Object.create(null);
  #refreshTimer;
  #countRequest = 0;
  #countErrorShown = false;

  count(taskId) { return Number(this.#counts[taskId] || 0); }

  refreshCounts() {
    clearTimeout(this.#refreshTimer);
    const request = ++this.#countRequest;
    this.#refreshTimer = setTimeout(async () => {
      try {
        const counts = await this.workspaceApi.attachmentCounts(this.state.activeOrganizationId);
        if (request !== this.#countRequest) return;
        this.#counts = counts;
        this.#countErrorShown = false;
        document.querySelectorAll('#task-rows [data-task-attachments]').forEach(button => this.#updateButton(button));
      } catch (error) {
        if (request !== this.#countRequest) return;
        console.error('Attachment counts could not be refreshed:', error);
        if (!this.#countErrorShown) this.app.notifier.notify(error.message, true);
        this.#countErrorShown = true;
      }
    }, 180);
  }

  #updateButton(button, count = this.count(button.dataset.taskAttachments)) {
    button.querySelector('.attachment-count').textContent = String(count);
    const label = this.app.transfer.fillText("Manage attachments ({0})", count);
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  // Shows the number of files of a task on its row buttons after the files were listed.
  showCount(taskId, count) {
    this.#counts[taskId] = count;
    document.querySelectorAll(`[data-task-attachments="${CSS.escape(taskId)}"]`).forEach(button => this.#updateButton(button, count));
  }

  size(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const units = ['KB', 'MB', 'GB'];
    let value = bytes / 1024, unit = 0;
    while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
    return `${new Intl.NumberFormat(this.locale(), { maximumFractionDigits: 1 }).format(value)} ${units[unit]}`;
  }

  accept = TaskAttachments.EXTENSIONS.map(ext => `.${ext}`).join(',');

  validate(files) {
    if (files.length > 20) throw new Error(this.t("Choose between 1 and 20 files."));
    for (const file of files) {
      const extension = file.name.split('.').pop().toLowerCase();
      if (!TaskAttachments.EXTENSIONS.includes(extension)) throw new Error(this.app.transfer.fillText("Unsupported attachment type: {0}.", file.name));
      if (file.size > TaskAttachments.MAX_FILE_BYTES) throw new Error(this.t("Each attachment must be 100 MB or smaller."));
    }
  }

  list = taskId => this.workspaceApi.attachmentList(this.state.activeOrganizationId, taskId);

  async add(taskId, files) {
    await this.workspaceApi.attachmentAdd(this.state.activeOrganizationId, taskId, files);
    this.app.notifier.notify(this.app.transfer.fillText("{0} attachment(s) added.", files.length));
  }

  openFile = (taskId, name) => this.workspaceApi.attachmentOpen(this.state.activeOrganizationId, taskId, name);

  remove = (taskId, name) => this.workspaceApi.attachmentRemove(this.state.activeOrganizationId, taskId, name);

  open(task) {
    if (task) this.app.modal.openModal(createElement(AttachmentManager, { task: { id: task.id, code: task.code } }));
  }
}
