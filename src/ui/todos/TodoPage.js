// Organization-local note cards and checklists: search, ordering and saving for TodoBoard, plus the card editor.
import { Component } from '../core/Component.js';
import { ColorMath, TodoLists } from '../shared.js';

export class TodoPage extends Component {
  query = '';
  draggingId = '';
  // Checklist items being saved, by card and item id, with the state the user chose.
  pending = new Map();
  #style(color) {
    const { text, header } = ColorMath.readableSurface(color);
    return `--todo-color:${color};--todo-text:${text};--todo-header:${header}`;
  }
  #html(card) {
    return card.textHtml === undefined ? this.esc(card.text).replace(/\r\n|\r|\n/g, '<br>') : this.app.richText.sanitize(card.textHtml);
  }
  cardStyle(color) {
    const { text, header } = ColorMath.readableSurface(color);
    return { '--todo-color': color, '--todo-text': text, '--todo-header': header };
  }
  noteHtml(card) {
    return this.#html(card);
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
    this.app.modal.openModal(this.ui`<form id="todo-form" style="${this.esc(this.#style(card.color))}"><div class="todo-form-header"><label class="field"><span class="sr-only">Title</span><input name="title" maxlength="${TodoLists.TITLE_MAX}" value="${this.esc(card.title)}" placeholder="Title" autocomplete="off"></label><button type="button" class="icon-button" data-close aria-label="Close">${this.ico('close')}</button></div>
      <div class="todo-form-fields">${this.app.fieldEditors.editor('todo-note-editor', "Note", this.#html(card))}
      <fieldset class="todo-editor-items"><legend>Checklist</legend><div id="todo-editor-items"></div><button type="button" class="button small" id="todo-add-item">${this.ico('plus')}Add item</button></fieldset></div>
      <div class="todo-form-footer"><button type="button" class="icon-button" id="todo-format" aria-label="Formatting" title="Formatting" aria-expanded="false"><u>A</u></button>${this.app.colorPicker.colorControl(card.color, this.t("Card"), 'id="todo-color"')}<span class="spacer"></span><button type="button" class="button" data-close>Cancel</button><button type="submit" class="button primary">Save card</button></div></form>`);
    const form = this.$('#todo-form'), list = this.$('#todo-editor-items'), color = this.$('#todo-color'), editor = this.$('#todo-note-editor');
    this.app.fieldEditors.wireEditors();
    const toolbar = form.querySelector('.rich-toolbar');
    toolbar.hidden = true;
    this.$('#todo-format').onclick = event => {
      toolbar.hidden = !toolbar.hidden;
      event.currentTarget.setAttribute('aria-expanded', String(!toolbar.hidden));
    };
    editor.setAttribute('data-placeholder', this.t("Note"));
    form.onkeydown = event => {
      if (!event.target.matches('#todo-note-editor, .todo-item-text')) return;
      const commands = { b: 'bold', i: 'italic', u: 'underline' }, command = commands[event.key.toLowerCase()];
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && command) {
        event.preventDefault();
        document.execCommand(command, false);
      }
    };
    color.onclick = () => this.app.colorPicker.openColorPicker(color);
    color.oninput = () => { form.style.cssText = this.#style(color.value); this.app.colorPicker.updateColorControl(color, color.value); };
    const add = item => {
      if (list.children.length >= TodoLists.ITEM_LIMIT) { this.app.notifier.notify("Too many checklist items.", true); return; }
      list.insertAdjacentHTML('beforeend', `<div class="todo-editor-item" data-item-id="${this.esc(item.id)}"><input type="checkbox" aria-label="${this.esc(this.t("Completed"))}" ${item.done ? 'checked' : ''}><div class="editable todo-item-text" contenteditable="true" role="textbox" aria-label="${this.esc(this.t("Checklist item"))}" data-placeholder="${this.esc(this.t("Checklist item"))}">${this.#html(item)}</div><button type="button" class="icon-button" data-remove-item title="${this.esc(this.t("Remove item"))}" aria-label="${this.esc(this.t("Remove item"))}">${this.ico('close')}</button></div>`);
      this.app.fieldEditors.wireEditable(list.lastElementChild.querySelector('.todo-item-text'));
    };
    card.items.forEach(add);
    this.$('#todo-add-item').onclick = () => { add({ id: this.uid(), text: '', done: false }); list.lastElementChild?.querySelector('.todo-item-text').focus(); };
    list.onclick = event => event.target.closest('[data-remove-item]')?.closest('.todo-editor-item').remove();
    form.onsubmit = this.app.notifier.action(async event => {
      event.preventDefault();
      const items = [...list.children].map(row => {
        const element = row.querySelector('.todo-item-text');
        return { id: row.dataset.itemId, text: element.innerText.trim(), textHtml: this.app.richText.sanitize(element.innerHTML), done: row.querySelector('input[type="checkbox"]').checked };
      }).filter(item => item.text);
      if (items.some(item => item.text.length > TodoLists.ITEM_MAX || item.textHtml.length > TodoLists.HTML_MAX)) throw new Error(this.t("The checklist item is too long."));
      const text = editor.innerText.trim(), textHtml = this.app.richText.sanitize(editor.innerHTML);
      if (text.length > TodoLists.TEXT_MAX || textHtml.length > TodoLists.HTML_MAX) throw new Error(this.t("The note is too long."));
      const updated = { ...card, title: form.elements.title.value.trim(), text, textHtml: text ? textHtml : '', color: color.value, items };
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
    });
    form.elements.title.focus();
  }
  remove(card) {
    this.app.modal.confirmDialog("Delete this card?", "The note and its checklist will be deleted.", async () => {
      await this.app.history.commit(next => { next.todos = (next.todos || []).filter(entry => entry.id !== card.id); });
      this.app.shell.rerenderPreservingView();
      this.app.notifier.notify("Card deleted.");
    });
  }
}
