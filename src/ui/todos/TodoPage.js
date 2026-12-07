// Organization-local note cards and checklists: search, ordering and saving for TodoBoard, plus the card editor.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { ColorMath, TodoLists } from '../shared.js';
import { TodoEditor } from './TodoEditor.jsx';

export class TodoPage extends Component {
  query = '';
  draggingId = '';
  // Checklist items being saved, by card and item id, with the state the user chose.
  pending = new Map();
  cardStyle(color) {
    const { text, header } = ColorMath.readableSurface(color);
    return { '--todo-color': color, '--todo-text': text, '--todo-header': header };
  }
  // Rich text of a card or checklist item; plain text saved by older versions keeps its line breaks.
  noteHtml(card) {
    return card.textHtml === undefined ? this.esc(card.text).replace(/\r\n|\r|\n/g, '<br>') : this.app.richText.sanitize(card.textHtml);
  }
  pendingKey = (cardId, itemId) => `${cardId}\n${itemId}`;
  visibleCards() {
    const words = this.query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    return (this.state.data.todos || []).filter(card => {
      const text = [card.title, card.text, ...card.items.map(item => item.text)].join(' ').toLocaleLowerCase();
      return words.every(word => text.includes(word));
    }).sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }
  render() {
    this.app.view.refresh('todos');
  }
  // The card of an action button, read from the current data because the page may be older than the last save.
  currentCard(id) {
    const card = (this.state.data.todos || []).find(entry => entry.id === id);
    if (!card) this.app.notifier.notify("This item no longer exists.", true);
    return card;
  }
  togglePin(id) {
    if (!this.currentCard(id)) return;
    this.app.notifier.action(async () => {
      await this.app.history.commit(next => {
        const current = next.todos.find(entry => entry.id === id);
        if (!current) throw new Error(this.t("This item no longer exists."));
        current.pinned = !current.pinned;
      });
      this.app.shell.rerenderPreservingView();
      this.$(`[data-todo-pin="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
    })();
  }
  toggleItem(cardId, itemId, done) {
    const key = this.pendingKey(cardId, itemId);
    this.app.notifier.action(async () => {
      this.pending.set(key, done);
      this.render();
      try {
        await this.app.history.commit(next => {
          const item = next.todos.find(card => card.id === cardId)?.items.find(entry => entry.id === itemId);
          if (!item) throw new Error(this.t("This item no longer exists."));
          item.done = done;
        });
      } finally {
        this.pending.delete(key);
        this.app.shell.rerenderPreservingView();
        this.$(`[data-todo="${CSS.escape(cardId)}"] [data-todo-item="${CSS.escape(itemId)}"]`)?.focus({ preventScroll: true });
      }
    })();
  }
  #clearDrag(grid) {
    this.draggingId = '';
    grid.querySelectorAll('.todo-dragging, .todo-drop-target').forEach(element => element.classList.remove('todo-dragging', 'todo-drop-target'));
  }
  dragStart(event) {
    const handle = event.target.closest('[data-drag-handle]'), card = handle?.closest('[data-todo]');
    if (!card || this.state.saving || this.state.organizationBusy) { event.preventDefault(); return; }
    this.draggingId = card.dataset.todo;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', this.draggingId);
    card.classList.add('todo-dragging');
  }
  dragOver(event) {
    const card = event.target.closest('[data-todo]');
    if (!this.draggingId || !card || card.dataset.todo === this.draggingId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    event.currentTarget.querySelectorAll('.todo-drop-target').forEach(element => element.classList.remove('todo-drop-target'));
    card.classList.add('todo-drop-target');
  }
  dragEnd(event) {
    this.#clearDrag(event.currentTarget);
  }
  drop(event) {
    const card = event.target.closest('[data-todo]'), source = this.draggingId;
    if (!source || !card || source === card.dataset.todo) { this.#clearDrag(event.currentTarget); return; }
    event.preventDefault();
    const rect = card.getBoundingClientRect(), after = event.clientX >= rect.left + rect.width / 2;
    const target = card.dataset.todo;
    this.#clearDrag(event.currentTarget);
    this.move(source, target, after);
  }
  keyDown(event) {
    const handle = event.target.closest('[data-drag-handle]');
    if (!handle || !['ArrowUp', 'ArrowDown'].includes(event.key) || event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
    const rows = [...event.currentTarget.querySelectorAll('[data-todo]')], index = rows.indexOf(handle.closest('[data-todo]')), down = event.key === 'ArrowDown', target = rows[index + (down ? 1 : -1)];
    if (!target) return;
    event.preventDefault();
    this.move(rows[index].dataset.todo, target.dataset.todo, down);
  }
  move(source, target, after) {
    this.app.notifier.action(async () => {
      try {
        await this.app.history.commit(next => TodoLists.move(next.todos, source, target, after));
        this.app.sortable.announceOrder(this.$('.todo-grid'), this.t("Card order saved."));
      } finally {
        this.app.shell.rerenderPreservingView();
        this.$(`[data-todo="${CSS.escape(source)}"] [data-drag-handle]`)?.focus({ preventScroll: true });
      }
    })();
  }
  edit(existing) {
    if (!existing && (this.state.data.todos || []).length >= TodoLists.LIMIT) { this.app.notifier.notify("Too many to-do cards.", true); return; }
    const card = existing ? structuredClone(existing) : { id: this.uid(), title: '', text: '', color: TodoLists.PALETTE[(this.state.data.todos || []).length % TodoLists.PALETTE.length], pinned: false, items: [] };
    this.app.modal.openModal(createElement(TodoEditor, { card, existing: Boolean(existing) }));
    this.$('#todo-form').elements.title.focus();
  }
  // Reads the card editor (TodoEditor) and stores the card, new or edited.
  async save(form, card, existing) {
    const editor = form.querySelector('#todo-note-editor');
    const items = [...form.querySelector('#todo-editor-items').children].map(row => {
      const element = row.querySelector('.todo-item-text');
      return { id: row.dataset.itemId, text: element.innerText.trim(), textHtml: this.app.richText.sanitize(element.innerHTML), done: row.querySelector('input[type="checkbox"]').checked };
    }).filter(item => item.text);
    if (items.some(item => item.text.length > TodoLists.ITEM_MAX || item.textHtml.length > TodoLists.HTML_MAX)) throw new Error(this.t("The checklist item is too long."));
    const text = editor.innerText.trim(), textHtml = this.app.richText.sanitize(editor.innerHTML);
    if (text.length > TodoLists.TEXT_MAX || textHtml.length > TodoLists.HTML_MAX) throw new Error(this.t("The note is too long."));
    const updated = { ...card, title: form.elements.title.value.trim(), text, textHtml: text ? textHtml : '', color: form.querySelector('#todo-color').value, items };
    if (!updated.title && !updated.text && !items.length) throw new Error(this.t("Add a title, note or checklist item."));
    await this.app.history.commit(next => {
      next.todos ??= [];
      const index = next.todos.findIndex(entry => entry.id === card.id);
      if (existing && index < 0) throw new Error(this.t("This item no longer exists."));
      if (index >= 0) next.todos[index] = updated; else next.todos.push(updated);
    });
    this.$('#modal').close();
    this.app.shell.rerenderPreservingView();
    this.app.notifier.notify("Card saved.");
  }
  remove(card) {
    this.app.modal.confirmDialog("Delete this card?", "The note and its checklist will be deleted.", async () => {
      await this.app.history.commit(next => { next.todos = (next.todos || []).filter(entry => entry.id !== card.id); });
      this.app.shell.rerenderPreservingView();
      this.app.notifier.notify("Card deleted.");
    });
  }
}
