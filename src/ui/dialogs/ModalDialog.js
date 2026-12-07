// Modal dialog and confirmation prompts.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { ConfirmDialog } from './ConfirmDialog.jsx';

export class ModalDialog extends Component {
  // Component drawn by ModalHost; null while the dialog holds markup written by a controller.
  content = null;
  // Confirmation drawn by ModalHost over the dialog content.
  overlay = null;
  #key = 0;
  openModal(content) {
    this.app.colorPicker.closeColorPicker();
    this.app.tagMenu.closeTagMenu();
    const host = this.$('#modal-content'), markup = typeof content === 'string';
    if (this.overlay || (markup && this.content)) {
      this.content = null;
      this.overlay = null;
      this.app.view.refresh('modal');
    }
    if (markup) host.innerHTML = content;
    else {
      if (!this.content) host.textContent = '';
      this.content = { key: ++this.#key, node: content };
      this.app.view.refresh('modal');
    }
    if (!this.$('#modal').open) this.$('#modal').showModal();
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => this.$('#modal').close());
  }
  confirmDialog(title, message, callback, afterClose, { action = "Confirm", tone = 'danger' } = {}) {
    if (this.$('#modal').open) this.$('#modal').close();
    const node = createElement(ConfirmDialog, { title, message, action, tone, onConfirm: async () => {
      await callback();
      if (this.content?.node === node) this.$('#modal').close();
      if (afterClose) await afterClose();
    } });
    this.openModal(node);
  }
  confirmOverlay(title, message, callback) {
    const opener = document.activeElement;
    const overlay = { key: ++this.#key, title, message, onConfirm: callback, onClose: () => {
      if (this.overlay !== overlay) return;
      this.overlay = null;
      this.app.view.refresh('modal');
      if (opener?.isConnected) opener.focus();
      else this.$('#modal-content .task-attachment-input')?.focus();
    } };
    this.overlay = overlay;
    this.app.view.refresh('modal');
    this.$('.confirm-overlay [data-confirm-cancel]').focus();
  }
}
