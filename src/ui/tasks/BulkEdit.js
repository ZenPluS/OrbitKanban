// Bulk edit of the selected tasks: the plan of the changes read from the bulk form (BulkEditor), applied in one history step.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { ColumnCleanup, ColumnSchema, ColumnValidator, PlatformLinks, RequiredFields } from '../shared.js';
import { BulkEditor } from './BulkEditor.jsx';

export class BulkEdit extends Component {
  #shiftDate = (date, days) => {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
  };
  #required = id => RequiredFields.isRequired(this.state.data.settings, 'tasks', id);
  // Successor columns are computed from the predecessors of the other tasks, so they cannot be edited.
  bulkFields = () => ColumnSchema.fieldsOf(this.state.data.settings, 'tasks').filter(field => field.type !== 'child');
  #isEmpty = value => value === undefined || value === null || value === '' || Array.isArray(value) && !value.length;
  #setCustom(task, id, value) {
    if (value !== undefined) (task.customFields ||= {})[id] = value;
    else if (task.customFields) delete task.customFields[id];
  }
  // A task cannot follow itself or any of its direct or indirect successors.
  #blocked(tasks, taskId, fieldId) {
    const successors = ColumnCleanup.successorIndex(tasks, fieldId), blocked = new Set([taskId]), queue = [taskId];
    while (queue.length) for (const id of successors.get(queue.shift()) || []) if (!blocked.has(id)) { blocked.add(id); queue.push(id); }
    return blocked;
  }
  #richStep(mode, editorId, name, read, write) {
    if (mode === 'clear') return task => write(task, '');
    const html = this.app.richText.sanitize(this.$(`#${editorId}`)?.innerHTML || '');
    if (!this.app.richText.plain(html)) throw new Error(this.app.transfer.fillText("Write the text to apply to {0}.", name));
    if (mode === 'replace') return task => write(task, html);
    return task => { const current = read(task) || ''; write(task, this.app.richText.plain(current) ? `${current}<div>${html}</div>` : html); };
  }
  #customValue(field, raw) {
    const text = String(raw ?? '').trim();
    if (!text) throw new Error(this.app.transfer.fillText("Enter the new value of {0}.", field.name));
    const value = ['number', 'effort'].includes(field.type) ? Number(text) : field.type === 'url' ? PlatformLinks.normalizeUrl(text) : field.type === 'platform' ? PlatformLinks.platformValue(field, text) : field.type === 'text' ? String(raw) : text;
    ColumnValidator.validateValue(value, field);
    return value;
  }
  // Disabled fieldsets are absent from FormData, so unchecked fields never change.
  plan(form, order) {
    const fields = new FormData(form), steps = [], required = [], modeOf = id => fields.get(`mode:${id}`) || '';
    const add = (id, name, step, empty) => { steps.push(step); if (this.#required(id)) required.push({ name, empty }); };
    const status = fields.get('statusId'), urgency = fields.get('urgencyId'), mode = fields.get('releaseMode'), mark = fields.get('highlightId'), hidden = fields.get('hidden');
    if (modeOf('code') === 'set') {
      const code = String(fields.get('value:code') || '').trim();
      if (!code) throw new Error("Enter the new portal code.");
      add('code', this.app.columns.columnName('code'), task => { task.code = code; }, task => !task.code.trim());
    } else if (modeOf('code') === 'clear') add('code', this.app.columns.columnName('code'), task => { task.code = ''; }, task => !task.code.trim());
    if (modeOf('sequence') === 'renumber') {
      const raw = String(fields.get('value:sequence') ?? '').trim(), start = Number(raw), position = new Map(order.map((id, index) => [id, index]));
      if (!raw || !Number.isInteger(start) || start < 0) throw new Error("Enter the first sequence number: a whole number from 0.");
      steps.push(task => { task.sequence = start + position.get(task.id); });
    }
    if (status) steps.push(task => { task.statusId = status; });
    if (urgency) steps.push(task => { task.urgencyId = urgency; });
    if (mode === 'set') {
      const date = fields.get('releaseDate');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Choose the new release date.");
      steps.push(task => { task.releaseDate = date; });
    } else if (mode === 'shift') {
      const days = Number(fields.get('shiftDays'));
      if (!Number.isInteger(days) || !days || Math.abs(days) > 3650) throw new Error("Enter how many days to move the release: a whole number other than zero.");
      steps.push(task => { if (task.releaseDate) task.releaseDate = this.#shiftDate(task.releaseDate, days); });
    } else if (mode === 'clear') steps.push(task => { task.releaseDate = ''; });
    if (mark) steps.push(task => { ColumnSchema.setTaskHighlightIds(task, mark === '__none' ? [] : [mark]); });
    if (modeOf('effort') === 'set') {
      const days = Number(fields.get('effortDays') || 0), hours = Number(fields.get('effortHours') || 0);
      if (![days, hours].every(value => Number.isFinite(value) && value >= 0)) throw new Error("Enter a valid effort: days and hours from 0.");
      const total = Math.round((days * this.state.data.settings.hoursPerDay + hours) * 100) / 100;
      add('effort', this.app.columns.columnName('effort'), task => { task.effortHours = total; }, task => task.effortHours <= 0);
    } else if (modeOf('effort') === 'clear') add('effort', this.app.columns.columnName('effort'), task => { task.effortHours = 0; }, task => task.effortHours <= 0);
    if (hidden) steps.push(task => { task.hidden = hidden === 'hide'; });
    for (const [id, editor, name] of [['description', 'bulk-description-editor', this.app.columns.columnName('description')], ['notes', 'bulk-notes-editor', this.app.columns.columnName('notes')]]) {
      if (modeOf(id)) add(id, name, this.#richStep(modeOf(id), editor, name, task => task[id], (task, html) => { task[id] = html; }), task => !this.app.richText.plain(task[id]));
    }
    const tags = this.state.data.settings.tags || [], addTags = tags.filter(tag => fields.get(`tag:${tag.id}`) === 'add').map(tag => tag.id), removeTags = tags.filter(tag => fields.get(`tag:${tag.id}`) === 'remove').map(tag => tag.id);
    if (addTags.length || removeTags.length) steps.push(task => {
      const current = task.tagIds || [];
      task.tagIds = [...current.filter(id => !removeTags.includes(id)), ...addTags.filter(id => !current.includes(id))];
    });
    for (const field of this.bulkFields()) {
      const id = field.id, choice = modeOf(id);
      const empty = task => field.type === 'richtext' ? !this.app.richText.plain(task.customFields?.[id] || '') : this.#isEmpty(task.customFields?.[id]);
      let step;
      if (field.type === 'richtext') step = choice && this.#richStep(choice, `bulk-editor-${id}`, field.name, task => task.customFields?.[id], (task, html) => this.#setCustom(task, id, html || undefined));
      else if (field.type === 'multiselect') {
        const added = [], removed = [];
        ColumnSchema.choices(field).forEach((option, index) => {
          const action = fields.get(`choice:${id}:${index}`);
          if (action === 'add') added.push(option.id);
          if (action === 'remove') removed.push(option.id);
        });
        if (added.length || removed.length) step = task => {
          const current = task.customFields?.[id] || [], value = [...current.filter(item => !removed.includes(item)), ...added.filter(item => !current.includes(item))];
          this.#setCustom(task, id, value.length ? value : undefined);
        };
      } else if (field.type === 'parent') {
        const chosen = fields.getAll(`ref:${id}`);
        if (choice && choice !== 'clear' && !chosen.length) throw new Error(this.app.transfer.fillText("Choose the tasks for {0}.", field.name));
        if (choice) step = (task, next) => {
          const current = task.customFields?.[id] || [], blocked = ['add', 'replace'].includes(choice) ? this.#blocked(next.tasks, task.id, id) : new Set();
          const value = choice === 'add' ? [...current, ...chosen.filter(item => !current.includes(item) && !blocked.has(item))] : choice === 'replace' ? chosen.filter(item => !blocked.has(item)) : choice === 'remove' ? current.filter(item => !chosen.includes(item)) : [];
          this.#setCustom(task, id, value.length ? value : undefined);
        };
      } else if (['select', 'boolean'].includes(field.type)) {
        const raw = fields.get(`value:${id}`);
        if (raw) { const value = raw === '__clear' ? undefined : field.type === 'boolean' ? raw === 'true' : raw; step = task => this.#setCustom(task, id, value); }
      } else if (choice) {
        const value = choice === 'clear' ? undefined : this.#customValue(field, fields.get(`value:${id}`));
        step = task => this.#setCustom(task, id, value);
      }
      if (step) add(id, field.name, step, empty);
    }
    const groups = this.state.data.groups || [], joinGroups = groups.filter(group => fields.get(`group:${group.id}`) === 'add').map(group => group.id), leaveGroups = groups.filter(group => fields.get(`group:${group.id}`) === 'remove').map(group => group.id);
    if (joinGroups.length || leaveGroups.length) steps.push((task, next) => {
      for (const group of next.groups || []) {
        const member = group.taskIds.includes(task.id);
        if (joinGroups.includes(group.id) && !member) group.taskIds.push(task.id);
        if (leaveGroups.includes(group.id) && member) group.taskIds = group.taskIds.filter(id => id !== task.id);
      }
    });
    return { steps, required, highlight: Boolean(mark) };
  }
  // Tasks checked in the bulk form, in list order.
  chosenIds = form => [...form.querySelectorAll('input[name="taskIds"]')].filter(box => box.checked).map(box => box.value);
  async apply(form) {
    const ids = new Set(this.chosenIds(form)), plan = this.plan(form, this.chosenIds(form));
    if (!ids.size) throw new Error("Select at least one task.");
    if (!plan.steps.length) throw new Error("Choose at least one field to change.");
    let changed = 0;
    await this.app.history.commit(next => {
      changed = 0;
      const membership = id => (next.groups || []).filter(group => group.taskIds.includes(id)).map(group => group.id).join();
      for (const task of next.tasks) {
        if (!ids.has(task.id)) continue;
        const before = JSON.stringify(task) + membership(task.id), emptyBefore = plan.required.map(check => check.empty(task));
        plan.steps.forEach(step => step(task, next));
        // Bulk edit cannot empty a mandatory field, even by removing values.
        plan.required.forEach((check, index) => { if (!emptyBefore[index] && check.empty(task)) throw new Error(this.app.transfer.fillText("{0} is required: bulk edit cannot leave it empty.", check.name)); });
        if (JSON.stringify(task) + membership(task.id) !== before) changed++;
      }
    });
    if (plan.highlight) ids.forEach(id => this.app.rowMarks.pendingMarks.delete(id));
    this.$('#modal').close();
    this.app.shell.rerenderPreservingView();
    this.app.notifier.notify(this.app.transfer.fillText("Bulk edit applied: {0} updated.", this.plural(changed, "tasks")));
  }
  deleteTasks(form, tasks) {
    const ids = new Set(this.chosenIds(form)), codes = tasks.filter(task => ids.has(task.id)).map(task => task.code);
    if (!ids.size) return;
    this.app.modal.confirmDialog("Delete the chosen tasks?", this.app.transfer.fillText("{0} will be permanently deleted: {1}. Issue associations will remain available.", this.plural(ids.size, "tasks"), codes.slice(0, 10).join(', ') + (codes.length > 10 ? '…' : '')), async () => {
      let removed = 0;
      await this.app.history.commit(next => {
        const before = next.tasks.length;
        next.tasks = next.tasks.filter(task => !ids.has(task.id));
        removed = before - next.tasks.length;
      });
      ids.forEach(id => { this.state.selectedTasks.delete(id); this.app.rowMarks.pendingMarks.delete(id); });
      this.app.shell.rerenderPreservingView();
      this.app.notifier.notify(this.app.transfer.fillText("Tasks deleted: {0}.", removed));
    });
  }
  bulkDialog(ids, context = '') {
    const wanted = new Set(ids), tasks = this.app.taskList.sortedRows(this.state.data.tasks.filter(task => wanted.has(task.id)));
    if (!tasks.length) { this.app.notifier.notify("Select at least one task.", true); return; }
    this.app.modal.openModal(createElement(BulkEditor, { tasks, context }));
  }
}
