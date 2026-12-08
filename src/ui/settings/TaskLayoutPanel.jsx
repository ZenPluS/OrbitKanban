// Task editor layout: a miniature of the task form, its summary and the required fields; the form designer edits it.
import { RequiredFields, TaskLayout } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';

export function TaskLayoutPanel() {
  const app = useApp(), { state } = app, { t } = useText();
  useRegion('settings-task-layout');
  const draft = state.settingsDraft, layout = TaskLayout.normalizeTaskEditorLayout(draft);
  const fields = TaskLayout.taskEditorFields(draft), byId = new Map(fields.map(field => [field.id, field]));
  const sections = layout.columns.flatMap(column => column.sections), placed = new Set(sections.flatMap(section => section.fields.map(field => field.id)));
  const required = RequiredFields.requiredOf(draft, 'tasks').filter(id => byId.has(id));
  const reset = () => {
    state.settingsDraft.taskEditorLayout = TaskLayout.defaultTaskEditorLayout(state.settingsDraft);
    app.taskLayout.drawTaskLayoutSettings(); app.settings.refreshSettingsState();
    app.notifier.notify("Default layout restored. Save the settings to apply it.");
  };
  const summary = [
    ["Window size", `${layout.width} × ${layout.height || t("automatic height")} px`],
    ["Layout columns", layout.columns.map(column => `${column.width}`).join(' : ')],
    ["Sections", String(sections.length)],
    ["Fields on the form", app.transfer.fillText("{0} of {1}", placed.size, fields.length)]
  ];
  return (
    <section className="panel settings-section full" id="task-layout-panel">
      <h2>{t("Task editor layout")}</h2>
      <p className="section-description">{t("Design the task form of this organization: drag fields into sections, create new sections and choose the size of the window. Fields left off the form keep their values; list columns are not changed.")}</p>
      <div className="layout-overview">
        <div className="layout-mini" id="task-layout-mini" aria-hidden="true"><LayoutSchematic layout={layout} byId={byId} required={new Set(required)} /></div>
        <div className="layout-overview-side">
          <dl className="layout-summary" id="task-layout-summary">
            {summary.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="storage-actions">
            <BarButton appearance="primary" id="open-form-designer" icon={<Icon name="edit" />} onClick={() => app.formDesigner.openFormDesigner()}>{t("Open form designer")}</BarButton>
            <BarButton id="reset-task-layout" icon={<Icon name="reset" />} onClick={reset}>{t("Restore default layout")}</BarButton>
          </div>
        </div>
      </div>
      <h3>{t("Required fields")}</h3>
      <p className="muted">{t("A required field must be filled in before saving, but only when it is on the form. Choose required fields in the form designer or in Column management.")}</p>
      <div className="layout-required" id="task-required-summary">
        {required.length ? required.map(id => (
          <span className={`layout-required-chip ${placed.has(id) ? '' : 'is-off'}`} key={id}>
            {app.taskLayout.layoutFieldName(byId.get(id))}<i className="required-mark" aria-hidden="true">*</i>{!placed.has(id) && <small>{t("not on the form: not checked")}</small>}
          </span>
        )) : <p className="muted">{t("No required fields.")}</p>}
      </div>
      <BarButton data-goto-settings-tab="custom-columns" icon={<Icon name="column-plus" />}>{t("Column management")}</BarButton>
    </section>
  );
}

function LayoutSchematic({ layout, byId, required }) {
  const app = useApp(), { t } = useText();
  return (
    <div className="layout-mini-columns" style={{ gridTemplateColumns: app.taskForm.taskLayoutTemplate(layout.columns) }}>
      {layout.columns.map((column, columnIndex) => (
        <div className="layout-mini-column" key={columnIndex}>
          {column.sections.map(section => (
            <div className="layout-mini-section" key={section.id}>
              {section.showName && section.name.trim() && <b>{section.name}</b>}
              <div className="layout-mini-grid" style={{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))` }}>
                {section.fields.length ? section.fields.map(field => {
                  const definition = byId.get(field.id);
                  return (
                    <span className={`layout-mini-field ${definition.type === 'richtext' ? 'is-rich' : ''}`} style={{ gridColumn: `span ${field.span}` }} key={field.id}>
                      {app.taskLayout.layoutFieldName(definition)}{required.has(field.id) && <i className="required-mark">*</i>}
                    </span>
                  );
                }) : <span className="layout-mini-empty">{t("Empty section")}</span>}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
