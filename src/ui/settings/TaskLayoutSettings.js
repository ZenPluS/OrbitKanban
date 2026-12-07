// Task form layout settings and required columns.
import { Component } from '../core/Component.js';
import { ColumnSchema, RequiredFields, TaskLayout } from '../shared.js';

export class TaskLayoutSettings extends Component {
  layoutFieldName = field => field.builtin ? this.term(field.name) : field.name;
  layoutSectionLabel = (section, index) => section.name.trim() || this.app.transfer.fillText("Section {0}", index + 1);
  taskLayoutPanel() {
    return `<section class="panel settings-section full" id="task-layout-panel"><h2>${this.esc(this.t("Task editor layout"))}</h2><p class="section-description">${this.esc(this.t("Design the task form of this organization: drag fields into sections, create new sections and choose the size of the window. Fields left off the form keep their values; list columns are not changed."))}</p><div class="layout-overview"><div class="layout-mini" id="task-layout-mini" aria-hidden="true"></div><div class="layout-overview-side"><dl class="layout-summary" id="task-layout-summary"></dl><div class="storage-actions"><button type="button" class="button primary" id="open-form-designer">${this.ico('edit')}${this.esc(this.t("Open form designer"))}</button><button type="button" class="button" id="reset-task-layout">${this.ico('reset')}${this.esc(this.t("Restore default layout"))}</button></div></div></div><h3>${this.esc(this.t("Required fields"))}</h3><p class="muted">${this.esc(this.t("A required field must be filled in before saving, but only when it is on the form. Choose required fields in the form designer or in Column management."))}</p><div class="layout-required" id="task-required-summary"></div><button type="button" class="button small" data-goto-settings-tab="custom-columns">${this.ico('column-plus')}${this.esc(this.t("Column management"))}</button></section>`;
  }
  // TaskLayoutPanel draws the draft layout, kept normalized here; nothing to draw outside the settings page.
  drawTaskLayoutSettings() {
    if (!this.$('#task-layout-mini')) return;
    this.state.settingsDraft.taskEditorLayout = TaskLayout.normalizeTaskEditorLayout(this.state.settingsDraft);
    this.app.view.refresh('settings-task-layout');
  }
  // Required flags live in a list ordered like the columns, so toggling back and forth does not leave unsaved changes.
  setRequiredColumn(settings, kind, id, required) {
    const chosen = new Set(RequiredFields.requiredOf(settings, kind));
    if (required) chosen.add(id); else chosen.delete(id);
    settings[RequiredFields.requiredKey(kind)] = ColumnSchema.schemaOf(settings, kind).map(field => field.id).filter(fieldId => chosen.has(fieldId));
  }
}
