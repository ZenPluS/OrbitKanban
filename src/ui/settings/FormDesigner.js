// Visual designer of the task form: this controller keeps the working layout, its history and the actions; designer/*.jsx draw the dialog.
import { Component } from '../core/Component.js';
import { TaskLayout } from '../shared.js';
import { DesignerPointer } from './designer/DesignerPointer.js';
import { DesignerSession } from './designer/DesignerSession.js';

export class FormDesigner extends Component {
  redrawColumnDefinitions = () => {};
  // The open designer (DesignerSession), drawn by FormDesignerHost into its body-level dialog; null when closed.
  session = null;
  LAYOUT_PRESETS = [[100], [50, 50], [40, 60], [60, 40], [33, 67], [67, 33], [33, 34, 33], [25, 50, 25]];
  openFormDesigner() {
    if (!this.state.settingsDraft || document.getElementById('form-designer')) return;
    const dialog = document.createElement('dialog');
    dialog.id = 'form-designer';
    dialog.className = 'form-designer';
    dialog.setAttribute('aria-labelledby', 'form-designer-title');
    const session = this.session = new DesignerSession(this.app, dialog);
    session.pointer = new DesignerPointer(this, session);
    // One step, like the rest of the settings: the design goes into the draft and the whole draft is saved.
    session.save = this.app.notifier.action(async () => { this.#applyDesign(session); await this.app.settings.saveSettings(); this.app.shell.rerenderPreservingView(); this.app.notifier.notify("Settings saved."); });
    document.body.append(dialog);
    dialog.addEventListener('pointerdown', event => session.pointer.pointerDown(event));
    dialog.addEventListener('keydown', event => this.#keyDown(session, event));
    dialog.addEventListener('focusin', event => {
      const item = event.target.closest?.('.designer-item'), section = event.target.matches?.('[data-designer-section]') && event.target, { selection } = session;
      if (item && !(selection.type === 'field' && selection.id === item.dataset.designerField)) this.select('field', item.dataset.designerField);
      else if (section && !(selection.type === 'section' && selection.id === section.dataset.designerSection)) this.select('section', section.dataset.designerSection);
    });
    dialog.addEventListener('cancel', event => { event.preventDefault(); if (!session.drag) this.requestClose(); });
    const observer = new ResizeObserver(() => this.fit());
    const onResize = () => this.fit();
    dialog.addEventListener('close', () => {
      if (!session.approved && session.dirty()) { dialog.showModal(); return; }
      if (session.drag) session.pointer.endDrag(false);
      session.resize?.cleanup();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      if (this.session === session) { this.session = null; this.app.view.refresh('designer'); }
      dialog.remove();
      this.app.themePainter.syncWindowChrome();
      this.$('#open-form-designer')?.focus();
    });
    dialog.showModal();
    this.app.themePainter.syncWindowChrome();
    this.paint();
    observer.observe(dialog.querySelector('#designer-modal'));
    window.addEventListener('resize', onResize);
    dialog.querySelector('.designer-palette-field')?.focus();
  }
  #$ = selector => this.session?.dialog.querySelector(selector);
  // ---- Drawing: each draw renders the dialog from the session; props draws also rebuild the properties pane with fresh inputs ----
  paint({ props = true } = {}) {
    const session = this.session, focused = document.activeElement, focusField = focused?.dataset?.designerField, focusSection = focused?.dataset?.designerSection;
    session.checkSelection();
    if (props) session.propsKey++;
    session.canvasKey++;
    session.pressed = new Set(session.selection.type === 'field' ? [session.selection.id] : []);
    this.app.view.refresh('designer');
    if (focusField) this.focusCanvas('field', focusField);
    else if (focusSection) this.focusCanvas('section', focusSection);
    this.fit();
  }
  paintProps() {
    this.session.checkSelection();
    this.session.propsKey++;
    this.app.view.refresh('designer');
  }
  select(type, id, { focus = false } = {}) {
    const session = this.session;
    session.selection = type === 'form' ? { type } : { type, id };
    if (type === 'field') session.pressed.add(id);
    this.paintProps();
    if (focus && type !== 'form') this.focusCanvas(type, id);
  }
  focusCanvas(type, id) {
    const element = this.#$('#designer-layout')?.querySelector(type === 'field' ? `[data-designer-field="${CSS.escape(id)}"]` : `[data-designer-section="${CSS.escape(id)}"]`);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  // Scales the preview to the free space like a zoom; the size line tells the real size and the zoom.
  fit() {
    const session = this.session, modal = this.#$('#designer-modal');
    if (!modal) return;
    const stage = this.#$('#designer-stage'), frame = this.#$('#designer-frame'), layout = session.layout;
    const width = layout.width + 2, height = modal.offsetHeight;
    if (!session.frozen) {
      const room = { width: stage.clientWidth - 56, height: stage.clientHeight - 90 };
      session.scale = Math.max(0.3, Math.min(1, room.width / width, room.height / Math.max(height, 1)));
    }
    const { scale } = session;
    modal.style.transform = `scale(${scale})`;
    frame.style.width = `${Math.round(width * scale)}px`;
    frame.style.height = `${Math.round(height * scale)}px`;
    // The real task window is capped at 94% of the app window and scrolls beyond that.
    const limited = height > Math.floor(window.innerHeight * 0.94);
    this.#$('#designer-size').textContent = `${layout.width} × ${layout.height ? `${layout.height}` : this.t("automatic height")} px · ${Math.round(scale * 100)}%` + (limited ? ` · ${this.t("limited to the window height")}` : '');
  }
  // Height of the automatic form now, as the starting value of a fixed height.
  autoHeight = () => Math.round((this.#$('#designer-modal').offsetHeight - 2) / 10) * 10;
  announce = message => this.app.sortable.announceOrder(this.#$('#designer-layout'), message);
  fieldName = id => this.app.taskLayout.layoutFieldName(this.session.byId.get(id));
  sectionLabel = id => this.app.taskLayout.layoutSectionLabel(this.session.findSection(id).section, this.session.sectionPosition(id));
  // ---- Changes ----
  mutate(change, key = '', options = {}) {
    if (!this.session.record(change, key)) return false;
    this.paint(options);
    return true;
  }
  #restore(from, to) { if (this.session.restore(from, to)) this.paint(); }
  undo = () => this.#restore(this.session.undoStack, this.session.redoStack);
  redo = () => this.#restore(this.session.redoStack, this.session.undoStack);
  resetLayout = () => {
    this.mutate(() => { this.session.state.layout = TaskLayout.defaultTaskEditorLayout(this.state.settingsDraft); });
    this.select('form');
    this.announce(this.t("Default layout restored."));
  };
  addFieldToForm(id) {
    const session = this.session;
    let sectionId;
    this.mutate(() => { sectionId = session.targetSection(this.uid); session.placeField(id, sectionId, session.findSection(sectionId).section.fields.length); });
    session.selection = { type: 'field', id };
    this.paint();
    this.focusCanvas('field', id);
    this.announce(this.app.transfer.fillText("“{0}” added to {1}.", this.fieldName(id), this.sectionLabel(sectionId)));
  }
  addSection(columnCount, columnIndex, index) {
    const session = this.session, section = session.newSection(columnCount, this.uid);
    this.mutate(() => {
      if (columnIndex === undefined) {
        const { selection } = session, anchor = selection.type === 'section' ? session.findSection(selection.id) : selection.type === 'field' ? session.locate(selection.id) : null;
        if (anchor) { columnIndex = anchor.columnIndex; index = anchor.index + 1; }
        else { columnIndex = session.layout.columns.length - 1; index = session.layout.columns.at(-1).sections.length; }
      }
      session.insertSection(section, columnIndex, index);
    });
    session.selection = { type: 'section', id: section.id };
    this.paint();
    this.focusCanvas('section', section.id);
    this.announce(this.t("Section added."));
  }
  moveFieldBy(id, step) {
    const session = this.session, where = session.locate(id);
    if (!where) return;
    const entries = session.allSections(), position = entries.findIndex(entry => entry.section.id === where.section.id);
    this.mutate(() => {
      const next = where.fieldIndex + step;
      if (next >= 0 && next < where.section.fields.length) where.section.fields.splice(next, 0, ...where.section.fields.splice(where.fieldIndex, 1));
      else if (entries[position + step]) { const target = entries[position + step].section; session.placeField(id, target.id, step < 0 ? target.fields.length : 0); }
    });
    this.focusCanvas('field', id);
    const now = session.locate(id);
    this.announce(this.app.transfer.fillText("Position {0} of {1} in {2}.", now.fieldIndex + 1, now.section.fields.length, this.sectionLabel(now.section.id)));
  }
  moveSectionBy(id, step, across = false) {
    const session = this.session, where = session.findSection(id);
    if (!where) return;
    this.mutate(() => {
      if (across) { const columnIndex = where.columnIndex + step; if (columnIndex >= 0 && columnIndex < session.layout.columns.length) session.moveSection(id, columnIndex, session.layout.columns[columnIndex].sections.length); }
      else if (where.index + step >= 0 && where.index + step < where.column.sections.length) session.moveSection(id, where.columnIndex, where.index + step);
    });
    this.focusCanvas('section', id);
    const now = session.findSection(id);
    this.announce(this.app.transfer.fillText("Column {0}, position {1} of {2}.", now.columnIndex + 1, now.index + 1, now.column.sections.length));
  }
  removeFieldFromForm(id) {
    this.mutate(() => this.session.removeField(id));
    this.announce(this.app.transfer.fillText("“{0}” removed from the form.", this.fieldName(id)));
  }
  deleteSection(id) {
    this.mutate(() => this.session.deleteSection(id));
    this.session.selection = { type: 'form' };
    this.paint();
    this.announce(this.t("Section deleted."));
  }
  // ---- Properties pane ----
  setFieldSection(id, sectionId) {
    const session = this.session;
    this.mutate(() => {
      if (!sectionId) session.removeField(id);
      else session.placeField(id, sectionId, session.findSection(sectionId).section.fields.length);
    });
  }
  setFieldSpan(id, span) { this.mutate(() => { const where = this.session.locate(id); where.section.fields[where.fieldIndex].span = span; }); }
  setFieldRequired(id, value) { this.mutate(() => this.session.toggleRequired(id, value)); }
  renameSection(id, name) { this.mutate(() => { this.session.findSection(id).section.name = name.slice(0, TaskLayout.TASK_LAYOUT.sectionName); }, `name:${id}`, { props: false }); }
  showSectionName(id, show) { this.mutate(() => { this.session.findSection(id).section.showName = show; }); }
  setSectionColumns(id, count) {
    this.mutate(() => {
      const section = this.session.findSection(id).section;
      section.columns = count;
      section.fields.forEach(field => { field.span = Math.min(field.span, section.columns); });
    });
  }
  setSectionColumn(id, columnIndex) { this.mutate(() => this.session.moveSection(id, columnIndex, this.session.layout.columns[columnIndex].sections.length)); }
  #number = (text, { min, max }) => { const value = Math.round(Number(text)); return Number.isFinite(value) && value >= min && value <= max ? value : null; };
  // Sizes apply while typing when they are valid; the change event (leaving the input) shows the size in use again.
  typeWidth(text) { const value = this.#number(text, TaskLayout.TASK_LAYOUT.width); if (value) this.mutate(() => { this.session.layout.width = value; }, 'width', { props: false }); }
  typeHeight(text) { const value = this.#number(text, TaskLayout.TASK_LAYOUT.height); if (value) this.mutate(() => { this.session.layout.height = value; }, 'height', { props: false }); }
  typeColumnWidth(index, text) { const value = this.#number(text, TaskLayout.TASK_LAYOUT.columnWidth); if (value) this.mutate(() => { this.session.layout.columns[index].width = value; }, `column:${index}`, { props: false }); }
  commitSize = () => { this.session.lastKey = ''; this.paintProps(); };
  setAutoHeight(auto) { this.mutate(() => { this.session.layout.height = auto ? 0 : Number(this.#$('#designer-height').value) || TaskLayout.TASK_LAYOUT.height.min; }); }
  applyPreset(widths) { this.mutate(() => this.session.setLayoutColumns(widths)); }
  // ---- Field list ----
  filterPalette(query) { this.session.paletteQuery = query; this.app.view.refresh('designer'); }
  showUnusedOnly(checked) { this.session.unusedOnly = checked; this.app.view.refresh('designer'); }
  // ---- Keyboard ----
  #keyDown(session, event) {
    const command = event.ctrlKey || event.metaKey, key = event.key.toLowerCase(), typing = event.target.closest('input, select, textarea');
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); if (!session.drag) this.requestClose(); return; }
    event.stopPropagation();
    if (command && !typing && (key === 'z' || key === 'y')) { event.preventDefault(); if (key === 'y' || event.shiftKey) this.redo(); else this.undo(); return; }
    if (command || event.altKey || session.drag) return;
    const grip = event.target.closest('[data-grip]'), limits = TaskLayout.TASK_LAYOUT;
    if (grip && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const step = (event.shiftKey ? 50 : 10) * (['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1), layout = session.layout;
      if (grip.dataset.grip === 'e') this.mutate(() => { layout.width = Math.max(limits.width.min, Math.min(limits.width.max, layout.width + step)); }, 'width');
      else this.mutate(() => { layout.height = Math.max(limits.height.min, Math.min(limits.height.max, (layout.height || this.autoHeight()) + step)); }, 'height');
      return;
    }
    const item = event.target.closest('.designer-item'), section = !item && event.target.matches('[data-designer-section]') && event.target, palette = event.target.closest('[data-palette-field]');
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (item) {
      const id = item.dataset.designerField;
      if (step) { event.preventDefault(); this.moveFieldBy(id, step); }
      else if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        const next = item.nextElementSibling?.dataset.designerField || item.previousElementSibling?.dataset.designerField;
        this.removeFieldFromForm(id);
        if (next) this.select('field', next, { focus: true }); else this.select('form');
      } else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.select('field', id); this.#$('#designer-field-section')?.focus(); }
    } else if (section) {
      const id = section.dataset.designerSection;
      if (step) { event.preventDefault(); this.moveSectionBy(id, step, event.key === 'ArrowLeft' || event.key === 'ArrowRight'); }
      else if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); this.mutate(() => session.deleteSection(id)); this.select('form'); this.announce(this.t("Section deleted.")); }
      else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.select('section', id); this.#$('#designer-section-name')?.focus(); }
    } else if (palette && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      const id = palette.dataset.paletteField;
      if (session.placedIds().has(id)) this.select('field', id, { focus: true }); else this.addFieldToForm(id);
    }
  }
  // ---- Closing ----
  #applyDesign(session) {
    if (this.state.view !== 4 || this.state.activeOrganizationId !== session.organizationId || !this.$('#task-layout-mini')) throw new Error(this.t("The settings page was reloaded: open the form designer again."));
    this.state.settingsDraft.taskEditorLayout = TaskLayout.normalizeTaskEditorLayout(this.state.settingsDraft, structuredClone(session.layout));
    this.state.settingsDraft.requiredTaskColumns = [...session.state.required];
    session.approved = true;
    session.dialog.close();
    this.app.taskLayout.drawTaskLayoutSettings(); this.redrawColumnDefinitions(); this.app.settings.refreshSettingsState();
  }
  requestClose = () => {
    const session = this.session;
    if (!session.dirty()) { session.approved = true; session.dialog.close(); return; }
    this.app.modal.confirmDialog("Discard the form changes?", "The changes made in the form designer have not been saved.", () => { session.approved = true; session.dialog.close(); });
  };
}
