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
  // Open highlight menu drawn by MarkMenuPopover: task id, task and its highlights when the menu opened.
  menu = null;
  #key = 0;
  closeMarkMenu(restoreFocus = false) {
    const menu = this.menu;
    if (!menu) return;
    const owner = document.querySelector(`[data-mark-task="${CSS.escape(menu.id)}"]`);
    this.menu = null;
    this.app.view.refresh('mark-menu');
    owner?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) owner?.focus();
  }
  openMarkMenu(button) {
    const id = button.dataset.markTask, open = this.menu;
    if (open) { const same = open.id === id; this.closeMarkMenu(); if (same) return; }
    const task = this.state.data.tasks.find(item => item.id === id);
    if (!task) return;
    this.menu = { key: ++this.#key, id, task, current: this.currentMarks(task) };
    this.app.view.refresh('mark-menu');
    const menu = document.getElementById('mark-menu');
    const rect = button.getBoundingClientRect(), width = menu.offsetWidth, height = menu.offsetHeight;
    menu.style.left = `${Math.max(8, Math.min(rect.right - width, innerWidth - width - 8))}px`;
    menu.style.top = `${rect.bottom + 6 + height > innerHeight - 8 ? Math.max(8, rect.top - height - 6) : rect.bottom + 6}px`;
    button.setAttribute('aria-expanded', 'true');
    (menu.querySelector('[aria-checked="true"]') || menu.querySelector('button')).focus({ preventScroll: true });
  }
  // Actions of MarkMenuPopover.
  chooseMark(menu, choice) {
    const value = this.#toggleMark(this.currentMarks(menu.task), choice);
    this.closeMarkMenu();
    this.#setTaskHighlight(menu.id, value).then(() => document.querySelector(`[data-mark-task="${CSS.escape(menu.id)}"]`)?.focus({ preventScroll: true }));
  }
  manageHighlights() {
    this.closeMarkMenu();
    this.app.settings.openSettingsTab('highlights');
  }
  install() {
    document.addEventListener('pointerdown', event => {
      const menu = this.menu && document.getElementById('mark-menu');
      if (menu && !menu.contains(event.target) && !event.target.closest('[data-mark-task]')) this.closeMarkMenu();
    }, true);
    window.addEventListener('scroll', event => { if (this.menu && !document.getElementById('mark-menu')?.contains(event.target)) this.closeMarkMenu(); }, true);
    window.addEventListener('resize', () => this.closeMarkMenu());
  }
}
