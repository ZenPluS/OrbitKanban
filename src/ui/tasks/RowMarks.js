// Row highlighter, row colors waiting to be saved and the highlight menu.
import { Component } from '../core/Component.js';
import { ColumnSchema } from '../shared.js';

export class RowMarks extends Component {
  // The highlighter bar and the painting state of the table; TasksPage draws them.
  drawHighlighter() {
    this.app.view.refresh('task-highlighter', 'task-table');
  }
  pendingMarks = new Map();
  markFlush = null;
  currentMarks = task => this.pendingMarks.has(task.id) ? this.pendingMarks.get(task.id) : ColumnSchema.taskHighlightIds(task);
  #toggleMark(ids, value) {
    return !value || value === 'erase' ? [] : ids.includes(value) ? ids.filter(id => id !== value) : [...ids, value];
  }
  paintRow(row) {
    const task = this.state.data.tasks.find(item => item.id === row.dataset.taskRow);
    if (!task) return;
    this.#setTaskHighlight(task.id, this.#toggleMark(this.currentMarks(task), this.state.highlighter));
  }
  // Clicks are applied to the page at once and saved in order, batching the rows colored while a save is running.
  #setTaskHighlight(id, value) {
    this.pendingMarks.set(id, value);
    this.app.view.refresh('task-table');
    this.markFlush ||= this.#flushMarks().finally(() => { this.markFlush = null; });
    return this.markFlush;
  }
  async #flushMarks() {
    try {
      while (this.pendingMarks.size) {
        while (this.state.saving || this.state.organizationBusy) await new Promise(resolve => setTimeout(resolve, 30));
        const batch = new Map(this.pendingMarks);
        if (![...batch.keys()].some(id => this.state.data.tasks.some(task => task.id === id))) { this.pendingMarks.clear(); break; }
        await this.app.history.commit(next => { for (const [id, value] of batch) { const task = next.tasks.find(item => item.id === id); if (task) ColumnSchema.setTaskHighlightIds(task, value); } });
        for (const [id, value] of batch) if (this.pendingMarks.get(id) === value) this.pendingMarks.delete(id);
      }
    } catch (error) {
      this.pendingMarks.clear();
      this.app.notifier.notify(error.message, true);
    }
    if (this.$('#modal').open) this.state.renderAfterModal = true;
    else if (this.state.view !== 4) this.app.shell.rerenderPreservingView();
  }
  closeMarkMenu(restoreFocus = false) {
    const menu = document.getElementById('mark-menu');
    if (!menu) return;
    const owner = document.querySelector(`[data-mark-task="${CSS.escape(menu.dataset.task)}"]`);
    menu.remove();
    owner?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) owner?.focus();
  }
  openMarkMenu(button) {
    const id = button.dataset.markTask, open = document.getElementById('mark-menu');
    if (open) { const same = open.dataset.task === id; this.closeMarkMenu(); if (same) return; }
    const task = this.state.data.tasks.find(item => item.id === id);
    if (!task) return;
    const current = this.currentMarks(task);
    const item = (value, label, swatch) => {
      const checked = value ? current.includes(value) : !current.length;
      return `<button type="button" role="menuitemcheckbox" aria-checked="${checked}" class="mark-choice" data-mark-choice="${this.esc(value)}">${swatch}<span>${this.esc(label)}</span>${checked ? `<b aria-hidden="true">${this.ico('check')}</b>` : ''}</button>`;
    };
    const menu = document.createElement('div');
    menu.id = 'mark-menu';
    menu.className = 'mark-menu';
    menu.dataset.task = id;
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', this.app.transfer.fillText("Highlight {0}", task.code));
    menu.innerHTML = this.app.presenter.highlightsOf().map(h => item(h.id, h.name, `<i class="mark-swatch" style="--mark:${h.color}"></i>`)).join('') +
      item('', this.t("No highlight"), '<i class="mark-swatch none"></i>') +
      `<hr><button type="button" role="menuitem" class="mark-choice" data-manage-highlights><i class="mark-swatch manage" aria-hidden="true">${this.ico('gear')}</i><span>${this.esc(this.t("Manage colors…"))}</span></button>`;
    document.body.append(menu);
    const rect = button.getBoundingClientRect(), width = menu.offsetWidth, height = menu.offsetHeight;
    menu.style.left = `${Math.max(8, Math.min(rect.right - width, innerWidth - width - 8))}px`;
    menu.style.top = `${rect.bottom + 6 + height > innerHeight - 8 ? Math.max(8, rect.top - height - 6) : rect.bottom + 6}px`;
    button.setAttribute('aria-expanded', 'true');
    menu.addEventListener('click', event => {
      if (event.target.closest('[data-manage-highlights]')) { this.closeMarkMenu(); this.app.settings.openSettingsTab('highlights'); return; }
      const choice = event.target.closest('[data-mark-choice]');
      if (!choice) return;
      const value = this.#toggleMark(this.currentMarks(task), choice.dataset.markChoice);
      this.closeMarkMenu();
      this.#setTaskHighlight(id, value).then(() => document.querySelector(`[data-mark-task="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }));
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' || event.key === 'Tab') { event.preventDefault(); event.stopPropagation(); this.closeMarkMenu(true); return; }
      const items = [...menu.querySelectorAll('button')], index = items.indexOf(document.activeElement);
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      items[(next + items.length) % items.length].focus();
    });
    (menu.querySelector('[aria-checked="true"]') || menu.querySelector('button')).focus({ preventScroll: true });
  }
  install() {
    document.addEventListener('pointerdown', event => {
      const menu = document.getElementById('mark-menu');
      if (menu && !menu.contains(event.target) && !event.target.closest('[data-mark-task]')) this.closeMarkMenu();
    }, true);
    window.addEventListener('scroll', event => { if (!document.getElementById('mark-menu')?.contains(event.target)) this.closeMarkMenu(); }, true);
    window.addEventListener('resize', () => this.closeMarkMenu());
  }
}
