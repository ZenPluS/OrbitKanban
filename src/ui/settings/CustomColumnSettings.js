// Custom column settings.
import { Component } from '../core/Component.js';
import { ColumnSchema, Limits, PlatformLinks, TaskLayout } from '../shared.js';

export class CustomColumnSettings extends Component {
  pendingCustomColumns() {
    return [...document.querySelectorAll('[data-add-field]')].filter(form => form.elements.name.value.trim());
  }
  // A predecessor column always comes with its successor column, which lists the tasks pointing back.
  #freeColumnName(base, fields) {
    const taken = new Set(fields.map(field => field.name.trim().toLocaleLowerCase()));
    let name = base, index = 2;
    while (taken.has(name.toLocaleLowerCase())) name = `${base} ${index++}`;
    return name;
  }
  newCustomFields(form, existing) {
    const values = new FormData(form), type = values.get('type'), id = `custom-${this.uid()}`;
    const field = { id, name: values.get('name').trim(), type, options: ['select', 'multiselect'].includes(type) ? [{ id: this.uid(), name: `${this.t("Option")} 1`, color: '#a392ff' }] : [], ...(type === 'platform' && { template: '' }) };
    if (type !== 'parent') return [field];
    return [field, { id: `custom-${this.uid()}`, name: String(values.get('childName') || '').trim() || this.#freeColumnName(this.t("Successors"), [...existing, field]), type: 'child', options: [], source: id }];
  }
  addableTypes = kind => Object.keys(this.app.columns.fieldTypeNames).filter(type => type !== 'child' && (kind === 'tasks' || !ColumnSchema.REFERENCE_TYPES.includes(type)));
  predecessorsName = fields => this.#freeColumnName(this.t("Predecessors"), fields);
  platformTemplatePreview(template) {
    const value = PlatformLinks.normalizeUrl(template), sample = this.state.data.tasks.find(task => task.code.trim())?.code.trim() || 'PRJ-1042';
    if (!value) return { text: this.t("No template: enter the full link in each task.") };
    if (!PlatformLinks.hasPlaceholder(value)) return { invalid: true, text: this.t("Add the {code} placeholder where the code on the platform must be inserted.") };
    if (!PlatformLinks.validTemplate(value)) return { invalid: true, text: this.t("Invalid address: use a web address, for example https://tickets.example.com/browse/{code}.") };
    return { sample, url: PlatformLinks.fillTemplate(value, sample) };
  }
  customColumnsPanel() {
    return `<section class="panel settings-section" id="custom-columns-panel"><h2>${this.esc(this.t("Column management"))}</h2><p class="section-description">${this.esc(this.t("Default and custom columns share the same controls. Deleting a column removes its values and related controls when settings are saved. Hiding only changes the table."))}</p><p class="section-description">${this.esc(this.t("Up to 40 custom columns per list. Deleted default columns can be restored below, without their old values."))}</p><p class="section-description">${this.esc(this.t("Save settings also includes new columns entered below. Use Add column to configure labels and colors immediately or prepare more columns before saving."))}</p>${['tasks', 'issues'].map((kind, index) => `<section class="custom-schema"><h3>${this.esc(this.app.sections.nameOf(kind))}</h3><div id="custom-definitions-${kind}"></div><div id="restore-columns-${kind}" class="storage-actions"></div><form class="custom-add-form" data-add-field="${kind}"><label class="field">${this.esc(this.t("Column name"))}<input name="name" maxlength="60" required></label><label class="field">${this.esc(this.t("Type"))}<select name="type">${this.addableTypes(kind).map(type => `<option value="${type}">${this.esc(this.t(this.app.columns.fieldTypeNames[type]))}</option>`).join('')}</select></label>${kind === 'tasks' ? `<label class="field" data-child-name hidden>${this.esc(this.t("Successors column name"))}<input name="childName" maxlength="60" placeholder="${this.esc(this.t("Successors"))}"></label>` : ''}<button type="submit" class="button">${this.esc(this.t("Add column"))}</button></form></section>`).join('')}<h3>${this.esc(this.t("Visible issue columns"))}</h3><div id="issue-columns-editor"></div></section>`;
  }
  #refreshChoiceSettings() {
    let panels = this.$('#choice-settings-panels');
    if (!panels) { panels = document.createElement('div'); panels.id = 'choice-settings-panels'; this.$('.settings-panels').append(panels); }
    panels.innerHTML = this.app.settings.choiceSettingsTabs().map(tab => `<section class="panel settings-section" id="${tab.panel}"><h2>${this.esc(tab.label)}</h2><p class="section-description">${this.esc(this.t("Manage labels, colors and order. Deleted labels are removed from rows when settings are saved; single choices become unassigned."))}</p>${tab.field.id === 'status' && tab.field.builtin ? `<p class="section-description">${this.esc(this.t("This order becomes the kanban order. Use the star to highlight tasks with this status."))}</p>` : ''}<div id="${tab.id}-list"></div><button type="button" class="button" data-add-choice="${tab.id}" ${tab.field.builtin ? `data-add-option="${tab.id}"` : ''}>${this.ico('plus')}${this.esc(this.t("Add label"))}</button></section>`).join('');
    document.querySelectorAll('[data-add-choice]').forEach(button => button.onclick = () => {
      const tab = this.app.settings.choiceSettingsTabs().find(tab => tab.id === button.dataset.addChoice), list = this.app.optionLists.optionCatalog(tab.id);
      if (list.length >= (tab.id === 'highlights' ? Limits.HIGHLIGHT_LIMIT : Limits.TAG_LIMIT)) { this.app.notifier.notify("Invalid column options.", true); return; }
      let index = 1;
      while (list.some(option => option.name.trim().toLocaleLowerCase() === `${this.t("Option")} ${index}`.toLocaleLowerCase())) index++;
      const color = this.app.optionLists.highlightPalette.find(color => !list.some(option => option.color.toLowerCase() === color)) || '#a392ff';
      list.push({ id: this.uid(), name: `${this.t("Option")} ${index}`, color, ...(tab.id === 'statuses' ? { highlight: false } : {}) });
      this.app.optionLists.drawOptionLists(); this.app.settings.refreshSettingsState();
    });
    this.app.optionLists.drawOptionLists(); this.app.settings.showSettingsTab(this.state.settingsTab); this.app.settings.refreshSettingsState();
  }
  // After every schema change: columns, task form layout, effort setting, editors and choice sections follow the draft.
  syncColumns() {
    const draft = this.state.settingsDraft;
    draft.taskColumns = this.configuredColumns('tasks', draft);
    draft.issueColumns = this.configuredColumns('issues', draft);
    draft.taskEditorLayout = TaskLayout.normalizeTaskEditorLayout(draft);
    this.app.taskLayout.drawTaskLayoutSettings();
    this.$('#hours-per-day').closest('.field').hidden = !['tasks', 'issues'].some(kind => ColumnSchema.schemaOf(draft, kind).some(field => field.type === 'effort'));
    this.app.columnEditor.columnEditor(this.$('#columns-editor'), draft.taskColumns, 'tasks', draft);
    this.app.view.refresh('settings-custom-columns');
    this.#refreshChoiceSettings();
    this.app.settings.refreshSettingsState();
  }
  wireCustomColumns() {
    this.app.formDesigner.redrawColumnDefinitions = () => this.app.view.refresh('settings-custom-columns');
    this.syncColumns();
  }
}