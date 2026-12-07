// Toast notifications and the error-reporting wrapper for event handlers.
import { Component } from '../core/Component.js';

export class Notifier extends Component {
  constructor(app) {
    super(app);
    this.notify = this.notify.bind(this);
  }
  #timeout;
  // Drawn by ToastHost: an error raised while a dialog is open stays inside it, above the backdrop.
  toast = { text: '', className: '', inModal: false };
  notify(message, error = false, detail = '') {
    this.toast = { text: this.t(message) + (detail ? ` ${detail}` : ''), className: error ? 'visible error' : 'visible', inModal: error && Boolean(this.$('#modal')?.open) };
    this.app.view.refresh('toast');
    clearTimeout(this.#timeout);
    this.#timeout = setTimeout(() => {
      this.toast = { ...this.toast, className: '' };
      this.app.view.refresh('toast');
    }, error ? 10000 : 3500);
  }
  action(handler) { return async event => { try { await handler(event); } catch (error) { this.notify(error.message, true); } }; }
  install() {
    this.$('#modal').addEventListener('close', () => {
      if (!this.toast.inModal) return;
      this.toast = { ...this.toast, inModal: false };
      this.app.view.refresh('toast');
    });
  }
}
