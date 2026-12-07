// Modal dialog and confirmation prompts.
import { Component } from '../core/Component.js';

export class ModalDialog extends Component {
  // Component drawn by ModalHost; null while the dialog holds markup written by a controller.
  content = null;
  #key = 0;
  openModal(content) {
    this.app.colorPicker.closeColorPicker();
    this.app.tagMenu.closeTagMenu();
    const host = this.$('#modal-content');
    if (typeof content === 'string') {
      if (this.content) { this.content = null; this.app.view.refresh('modal'); }
      host.innerHTML = content;
    } else {
      if (!this.content) host.textContent = '';
      this.content = { key: ++this.#key, node: content };
      this.app.view.refresh('modal');
    }
    if (!this.$('#modal').open) this.$('#modal').showModal();
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => this.$('#modal').close());
  }
  confirmDialog(title, message, callback, afterClose, { action = "Confirm", tone = 'danger' } = {}) {
    if (this.$('#modal').open) this.$('#modal').close();
    this.openModal(this.ui`<div class="modal-heading"><h2>${this.esc(this.t(title))}</h2></div><p class="confirm-message">${this.esc(this.t(message))}</p><div class="modal-actions"><span class="spacer"></span><button class="button" data-close>Cancel</button><button class="button ${tone}" id="confirm-action">${this.esc(this.t(action))}</button></div>`);
    const confirm = this.$('#confirm-action');
    confirm.onclick = this.app.notifier.action(async () => {
      if (confirm.disabled) return;
      confirm.disabled = true;
      const confirmation = this.$('#modal-content').firstElementChild;
      try {
        await callback();
        if (this.$('#modal-content').firstElementChild === confirmation) this.$('#modal').close();
        if (afterClose) await afterClose();
      } finally { if (confirm.isConnected) confirm.disabled = false; }
    });
  }
  confirmOverlay(title, message, callback) {
    const host = this.$('#modal-content'), opener = document.activeElement;
    host.querySelector('.confirm-overlay')?.remove();
    host.insertAdjacentHTML('beforeend', this.ui`<div class="confirm-overlay"><section class="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-overlay-title" aria-describedby="confirm-overlay-message"><div class="modal-heading"><h2 id="confirm-overlay-title">${this.esc(this.t(title))}</h2></div><p class="confirm-message" id="confirm-overlay-message">${this.esc(this.t(message))}</p><div class="modal-actions"><span class="spacer"></span><button type="button" class="button" data-confirm-cancel>Cancel</button><button type="button" class="button danger" data-confirm-action>Delete</button></div></section></div>`);
    const overlay = host.querySelector('.confirm-overlay'), cancel = overlay.querySelector('[data-confirm-cancel]'), confirm = overlay.querySelector('[data-confirm-action]');
    const close = () => {
      overlay.remove();
      if (opener?.isConnected) opener.focus();
      else host.querySelector('.task-attachment-input')?.focus();
    };
    cancel.onclick = close;
    confirm.onclick = this.app.notifier.action(async () => {
      confirm.disabled = true;
      cancel.disabled = true;
      try {
        await callback();
        close();
      } finally {
        if (overlay.isConnected) {
          confirm.disabled = false;
          cancel.disabled = false;
        }
      }
    });
    overlay.onkeydown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        (event.shiftKey ? confirm : cancel).focus();
      }
    };
    cancel.focus();
  }
}
