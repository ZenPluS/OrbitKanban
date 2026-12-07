// Task form layout settings and required columns.
import { Component } from '../core/Component.js';
import { ColumnSchema, RequiredFields, TaskLayout } from '../shared.js';

export class TaskLayoutSettings extends Component {
  layoutFieldName = field => field.builtin ? this.term(field.name) : field.name;
  layoutSectionLabel = (section, index) => section.name.trim() || this.app.transfer.fillText("Section {0}", index + 1);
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
