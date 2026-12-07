// Working copy of the task form in the form designer: layout, required fields, selection, palette filter and undo history.
import { ColumnSchema, RequiredFields, TaskLayout } from '../../shared.js';

export class DesignerSession {
  constructor(app, dialog) {
    const draft = app.state.settingsDraft;
    this.app = app;
    this.dialog = dialog;
    this.organizationId = app.state.activeOrganizationId;
    this.fields = TaskLayout.taskEditorFields(draft);
    this.byId = new Map(this.fields.map(field => [field.id, field]));
    this.state = { layout: structuredClone(TaskLayout.normalizeTaskEditorLayout(draft)), required: RequiredFields.requiredOf(draft, 'tasks') };
    this.initial = JSON.stringify(this.state);
    this.undoStack = [];
    this.redoStack = [];
    this.selection = { type: 'form' };
    this.lastKey = '';
    this.scale = 1;
    this.frozen = false;
    this.approved = false;
    this.drag = null;
    this.paletteQuery = '';
    this.unusedOnly = false;
    // The properties pane is drawn again (with fresh inputs) only when this changes, like the pane the markup designer rebuilt.
    this.propsKey = 0;
    this.canvasKey = 0;
    this.resize = null;
    // Field items selected since the form preview was last drawn keep aria-pressed="false", as the markup designer left them.
    this.pressed = new Set();
    // The blurred app behind the designer shows the task list as it was when the designer opened.
    this.backdrop = app.taskList.sortedRows(app.presenter.visibleTasks()).slice(0, 16);
  }
  get layout() { return this.state.layout; }
  allSections = () => this.state.layout.columns.flatMap((column, columnIndex) => column.sections.map((section, index) => ({ section, column, columnIndex, index })));
  findSection = id => this.allSections().find(entry => entry.section.id === id);
  locate(id) {
    for (const entry of this.allSections()) {
      const fieldIndex = entry.section.fields.findIndex(field => field.id === id);
      if (fieldIndex >= 0) return { ...entry, fieldIndex };
    }
    return null;
  }
  placedIds = () => new Set(this.allSections().flatMap(entry => entry.section.fields.map(field => field.id)));
  required = id => this.state.required.includes(id);
  sectionPosition = id => this.allSections().findIndex(entry => entry.section.id === id);
  snapshot = () => JSON.stringify(this.state);
  dirty = () => this.snapshot() !== this.initial;
  // Applies a change and records the previous state; changes with the same key (typing in one input) make a single undo step.
  record(change, key = '') {
    const before = this.snapshot();
    change();
    if (this.snapshot() === before) return false;
    if (!key || key !== this.lastKey) { this.undoStack.push(before); if (this.undoStack.length > 100) this.undoStack.shift(); }
    this.redoStack.length = 0;
    this.lastKey = key;
    return true;
  }
  // Undo (from undoStack to redoStack) or redo (the other way round).
  restore(from, to) {
    if (!from.length) return false;
    to.push(this.snapshot());
    const saved = JSON.parse(from.pop());
    this.state.layout = saved.layout; this.state.required = saved.required; this.lastKey = '';
    if (this.selection.type === 'section' && !this.findSection(this.selection.id)) this.selection = { type: 'form' };
    return true;
  }
  // The properties pane falls back to the form when the selected field or section is gone.
  checkSelection() {
    const { type, id } = this.selection;
    if (type === 'field' ? !this.byId.has(id) : type === 'section' && !this.findSection(id)) this.selection = { type: 'form' };
  }
  unplace = id => { if (!this.state.layout.unplaced.includes(id)) this.state.layout.unplaced.push(id); };
  detachField(id) {
    const where = this.locate(id);
    if (where) return where.section.fields.splice(where.fieldIndex, 1)[0];
    this.state.layout.unplaced = this.state.layout.unplaced.filter(fieldId => fieldId !== id);
    return { id, span: this.byId.get(id).span };
  }
  placeField(id, sectionId, index) {
    const target = this.findSection(sectionId)?.section;
    if (!target || !this.byId.has(id)) return;
    const field = this.detachField(id);
    target.fields.splice(Math.max(0, Math.min(index, target.fields.length)), 0, { id, span: Math.min(field.span, target.columns) });
  }
  removeField(id) {
    if (!this.locate(id)) return;
    this.detachField(id); this.unplace(id);
  }
  newSection(columnCount, uid) {
    if (this.allSections().length >= TaskLayout.TASK_LAYOUT.sections) throw new Error(this.app.transfer.fillText("A form can have up to {0} sections.", TaskLayout.TASK_LAYOUT.sections));
    let id;
    do id = `section-${uid().slice(0, 8)}`; while (this.findSection(id));
    return { id, name: this.app.t("New section").slice(0, TaskLayout.TASK_LAYOUT.sectionName), showName: true, columns: columnCount, fields: [] };
  }
  insertSection(section, columnIndex, index) {
    const columns = this.state.layout.columns, column = columns[Math.min(columnIndex, columns.length - 1)];
    column.sections.splice(Math.max(0, Math.min(index, column.sections.length)), 0, section);
  }
  moveSection(id, columnIndex, index) {
    const where = this.findSection(id);
    if (!where) return;
    where.column.sections.splice(where.index, 1);
    this.insertSection(where.section, columnIndex, index);
  }
  deleteSection(id) {
    const where = this.findSection(id);
    if (!where) return;
    where.section.fields.forEach(field => this.unplace(field.id));
    where.column.sections.splice(where.index, 1);
  }
  setLayoutColumns(widths) {
    const columns = this.state.layout.columns, kept = widths.map((width, index) => ({ width, sections: columns[index]?.sections || [] }));
    kept.at(-1).sections.push(...columns.slice(widths.length).flatMap(column => column.sections));
    this.state.layout.columns = kept;
  }
  // Target section for keyboard and click additions: the selection, else the first section, else a new one.
  targetSection(uid) {
    const { selection } = this;
    if (selection.type === 'section' && this.findSection(selection.id)) return selection.id;
    if (selection.type === 'field' && this.locate(selection.id)) return this.locate(selection.id).section.id;
    const first = this.allSections()[0];
    if (first) return first.section.id;
    const section = this.newSection(2, uid);
    this.insertSection(section, 0, 0);
    return section.id;
  }
  toggleRequired(id, value) {
    const chosen = new Set(this.state.required);
    if (value) chosen.add(id); else chosen.delete(id);
    this.state.required = ColumnSchema.schemaOf(this.app.state.settingsDraft, 'tasks').map(field => field.id).filter(fieldId => chosen.has(fieldId));
  }
}
