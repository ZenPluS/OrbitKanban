// Popup menu that assigns tags to a task from the list, labels or predecessors to a record; TagMenuPopover draws it.
import { Component } from '../core/Component.js';

export class TagMenu extends Component {
  // Open menu: task id, owner selector, task or custom picker (field, values, form, options, apply), initial ids, container, search text.
  menu = null;
  #key = 0;
  closeTagMenu(restoreFocus = false) {
    const menu = this.menu;
    if (!menu) return;
    const owner = document.querySelector(menu.owner);
    this.menu = null;
    this.app.view.refresh('tag-menu');
    owner?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) owner?.focus({ preventScroll: true });
  }
  openTagMenu(button, custom) {
    const id = button.dataset.taskTags, owner = custom ? `${custom.form ? '#' + custom.form.id : '#content'} [data-choice-picker="${CSS.escape(button.dataset.choicePicker)}"]` : `[data-task-tags="${CSS.escape(id)}"]`, same = this.menu?.owner === owner;
    this.closeTagMenu();
    this.app.rowMarks.closeMarkMenu();
    if (same) return;
    const task = this.state.data.tasks.find(task => task.id === id);
    if (!task && !custom) return;
    const menu = this.menu = { key: ++this.#key, id, owner, task, custom, initial: new Set(custom ? custom.values : task.tagIds || []), container: custom?.form ? this.$('#modal') : document.body, query: '', busy: false };
    this.app.view.refresh('tag-menu');
    const element = document.getElementById('tag-menu');
    this.#positionTagMenu();
    button.setAttribute('aria-expanded', 'true');
    if (this.menu === menu) (element.querySelector('input') || element.querySelector('button')).focus({ preventScroll: true });
  }
  // Actions of TagMenuPopover.
  searchTagMenu(menu, text) {
    menu.query = text;
    this.app.view.refresh('tag-menu');
  }
  async applyTagMenu(menu, event) {
    event.preventDefault();
    const { custom, initial, id, owner } = menu;
    const chosen = new Set(new FormData(event.currentTarget).getAll('tagIds'));
    const added = [...chosen].filter(id => !initial.has(id)), removed = [...initial].filter(id => !chosen.has(id));
    menu.busy = true;
    this.app.view.refresh('tag-menu');
    try {
      if (custom) await custom.apply(added, removed, [...chosen]);
      else await this.app.history.commit(next => {
        const row = next.tasks.find(task => task.id === id);
        if (!row) throw new Error("Task no longer available.");
        const known = new Set(next.settings.tags.map(tag => tag.id));
        row.tagIds = [...new Set([...(row.tagIds || []).filter(id => !removed.includes(id)), ...added])].filter(id => known.has(id));
      });
      this.closeTagMenu();
      if (!custom?.form) this.app.shell.rerenderPreservingView();
      document.querySelector(owner)?.focus({ preventScroll: true });
    } finally {
      menu.busy = false;
      if (this.menu === menu) this.app.view.refresh('tag-menu');
    }
  }
  #positionTagMenu() {
    const owner = document.querySelector(this.menu.owner), element = document.getElementById('tag-menu');
    if (!owner) { this.closeTagMenu(); return; }
    const rect = owner.getBoundingClientRect();
    element.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - element.offsetWidth - 8))}px`;
    element.style.top = `${Math.max(8, Math.min(rect.bottom + 4, innerHeight - element.offsetHeight - 8))}px`;
  }
  install() {
    document.addEventListener('pointerdown', event => {
      const element = this.menu && document.getElementById('tag-menu');
      if (element && !element.contains(event.target) && !event.target.closest('[data-task-tags], [data-choice-picker]')) this.closeTagMenu();
    }, true);
    window.addEventListener('scroll', event => {
      const element = this.menu && document.getElementById('tag-menu');
      if (!element || element.contains(event.target)) return;
      if (element.closest('#modal')) this.#positionTagMenu(); else this.closeTagMenu();
    }, true);
    window.addEventListener('resize', () => this.closeTagMenu());
  }
}
