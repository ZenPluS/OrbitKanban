// Column management: the definitions of both lists, restoring deleted default columns, adding columns and the visible issue columns.
import { useState } from 'react';
import { Checkbox, Select } from '@fluentui/react-components';
import { ColumnCleanup, ColumnSchema, ColumnValidator, PlatformLinks, RequiredFields, TaskLayout } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { DangerButton } from '../kit/DangerButton.jsx';
import { DragHandle } from '../kit/DragHandle.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { ColumnList } from '../columns/ColumnList.jsx';
import { useSortable } from '../columns/useSortable.js';

const KINDS = ['tasks', 'issues'];
const fieldsKey = kind => kind === 'tasks' ? 'taskFields' : 'issueFields';
const columnsKey = kind => kind === 'tasks' ? 'taskColumns' : 'issueColumns';

export function ColumnManagementPanel() {
  const app = useApp(), { state } = app, { t } = useText();
  useRegion('settings-custom-columns');
  return (
    <section className="panel settings-section" id="custom-columns-panel">
      <h2>{t("Column management")}</h2>
      <p className="section-description">{t("Default and custom columns share the same controls. Deleting a column removes its values and related controls when settings are saved. Hiding only changes the table.")}</p>
      <p className="section-description">{t("Up to 40 custom columns per list. Deleted default columns can be restored below, without their old values.")}</p>
      <p className="section-description">{t("Save settings also includes new columns entered below. Use Add column to configure labels and colors immediately or prepare more columns before saving.")}</p>
      {KINDS.map(kind => (
        <section className="custom-schema" key={kind}>
          <h3>{app.sections.nameOf(kind)}</h3>
          <ColumnDefinitions kind={kind} />
          <RestoreColumns kind={kind} />
          <AddColumnForm kind={kind} />
        </section>
      ))}
      <h3>{t("Visible issue columns")}</h3>
      <ColumnList id="issue-columns-editor" kind="issues" region="settings-column-editors" columns={() => state.settingsDraft.issueColumns} settings={() => state.settingsDraft} onEdit={app.settings.refreshSettingsState} />
    </section>
  );
}

function ColumnDefinitions({ kind }) {
  const app = useApp(), draft = app.state.settingsDraft, key = fieldsKey(kind), columnKey = columnsKey(kind);
  const container = useSortable('.custom-definition', (from, to) => {
    const settings = app.state.settingsDraft;
    settings[columnKey].splice(to, 0, ...settings[columnKey].splice(from, 1));
    settings[key].sort((a, b) => settings[columnKey].findIndex(column => column.id === a.id) - settings[columnKey].findIndex(column => column.id === b.id));
    app.customColumns.syncColumns();
  });
  const schema = ColumnSchema.schemaOf(draft, kind);
  // Only the task editor has a configurable form: a required task field left off it is not checked.
  const placed = kind === 'tasks' ? new Set(TaskLayout.normalizeTaskEditorLayout(draft).columns.flatMap(column => column.sections.flatMap(section => section.fields.map(field => field.id)))) : null;
  return (
    <div id={`custom-definitions-${kind}`} ref={container}>
      {app.customColumns.configuredColumns(kind, draft).map(column => {
        const field = schema.find(field => field.id === column.id);
        return <ColumnDefinition key={field.id} kind={kind} field={field} schema={schema} placed={placed} />;
      })}
    </div>
  );
}

function ColumnDefinition({ kind, field, schema, placed }) {
  const app = useApp(), { state } = app, { t, fill } = useText();
  const name = field.builtin ? t(field.name) : field.name, choice = ['select', 'multiselect'].includes(field.type);
  const rename = event => { field.name = event.target.value; app.customColumns.syncColumns(); };
  const remove = () => {
    const paired = ColumnSchema.REFERENCE_TYPES.includes(field.type) && schema.find(item => item.id !== field.id && (item.source === field.id || field.source === item.id));
    app.modal.confirmDialog("Delete this column?", t("Column values will be deleted when settings are saved.") + ` (${field.builtin ? t(field.name) : field.name})` + (paired ? ' ' + fill("The linked column {0} is deleted too.", paired.name) : ''), async () => {
      ColumnCleanup.removeColumn(state.settingsDraft, kind, field.id);
      app.customColumns.syncColumns();
    });
  };
  return (
    <article className="custom-definition" data-field-id={field.id} data-builtin={field.builtin ? '' : undefined}>
      <DragHandle name={name} />
      <div className="custom-definition-fields">
        {field.builtin ? <strong>{name}</strong> : <FieldBox label={t("Column name")} controlId={`column-name-${kind}-${field.id}`}><TextInput id={`column-name-${kind}-${field.id}`} data-field-name="" maxLength={60} autoComplete="off" defaultValue={name} onInput={rename} /></FieldBox>}
        <span className="muted">{t(app.columns.fieldTypeNames[field.type]) + (field.type === 'child' ? ' · ' + fill("Filled from {0}", schema.find(item => item.id === field.source)?.name || '—') : '')}</span>
        <RequiredControl kind={kind} field={field} placed={placed} />
        {choice && <BarButton data-goto-settings-tab={field.catalog || `choice-${kind}-${field.id}`} icon={<Icon name="palette" />}>{t("Manage labels and colors")}</BarButton>}
        {field.type === 'platform' && <PlatformTemplate field={field} />}
      </div>
      <DangerButton data-delete-field="" aria-label={`${t("Delete")}: ${name}`} onClick={remove}>{t("Delete")}</DangerButton>
    </article>
  );
}

function RequiredControl({ kind, field, placed }) {
  const app = useApp(), { state } = app, { t } = useText(), draft = state.settingsDraft;
  const allowed = RequiredFields.canRequire(draft, kind, field.id), on = allowed && RequiredFields.isRequired(draft, kind, field.id);
  const toggle = event => {
    const input = event.currentTarget;
    app.taskLayout.setRequiredColumn(state.settingsDraft, kind, field.id, input.checked);
    app.view.refresh('settings-custom-columns'); app.taskLayout.drawTaskLayoutSettings(); app.settings.refreshSettingsState();
    input.focus();
  };
  return (
    <>
      <Checkbox className="required-toggle" root={{ title: allowed ? undefined : t("This field cannot be required.") }} data-field-required="" checked={on} disabled={!allowed} onChange={toggle} label={t("Required")} />
      {on && placed && !placed.has(field.id) && <small className="required-off"><Icon name="warning" />{t("not on the form: not checked")}</small>}
    </>
  );
}

// The template keeps what is typed; the draft stores it normalized.
function PlatformTemplate({ field }) {
  const app = useApp(), { t } = useText(), [typed, setTyped] = useState(() => field.template || '');
  const preview = app.customColumns.platformTemplatePreview(typed);
  const edit = event => {
    field.template = PlatformLinks.normalizeUrl(event.target.value); setTyped(event.target.value);
    app.view.refresh('settings-custom-columns'); app.settings.refreshSettingsState();
  };
  return (
    <div className="platform-template">
      <FieldBox label={t("Link template")} controlId={`link-template-${field.id}`} hint={t("Put {code} where the code entered in the task goes. Leave empty to enter full links.")}>
        <TextInput id={`link-template-${field.id}`} data-field-template="" maxLength={2000} spellCheck="false" autoComplete="off" inputMode="url" placeholder="https://tickets.example.com/browse/{code}" defaultValue={field.template || ''} onInput={edit} />
      </FieldBox>
      <span className={`portal-preview${preview.invalid ? ' invalid' : ''}`} data-template-preview="" aria-live="polite">
        {preview.url ? <>{`${t("Preview with")} `}<strong>{preview.sample}</strong>{': '}<a className="portal-link" href={preview.url} data-open-url="">{preview.url}<Icon name="external" /></a></> : preview.text}
      </span>
    </div>
  );
}

function RestoreColumns({ kind }) {
  const app = useApp(), { state } = app, { t } = useText();
  const restore = id => {
    const deletedKey = ColumnSchema.deletedKey(kind);
    state.settingsDraft[deletedKey] = state.settingsDraft[deletedKey].filter(item => item !== id);
    app.customColumns.syncColumns();
  };
  return (
    <div id={`restore-columns-${kind}`} className="storage-actions">
      {ColumnSchema.BUILTIN_FIELDS[kind].filter(field => !app.customColumns.hasColumn(field.id, kind, state.settingsDraft)).map(field => (
        <BarButton key={field.id} data-restore-column={field.id} icon={<Icon name="reset" />} onClick={() => restore(field.id)}>{t("Restore column") + ': ' + t(field.name)}</BarButton>
      ))}
    </div>
  );
}

// The form stays uncontrolled: unsaved settings and Save read the names typed here (pendingCustomColumns).
function AddColumnForm({ kind }) {
  const app = useApp(), { state } = app, { t } = useText(), [reference, setReference] = useState(false);
  const add = app.notifier.action(event => {
    event.preventDefault();
    const form = event.currentTarget, fields = app.customColumns.newCustomFields(form, state.settingsDraft[fieldsKey(kind)]);
    ColumnValidator.validateFields([...state.settingsDraft[fieldsKey(kind)], ...fields], kind);
    state.settingsDraft[fieldsKey(kind)].push(...fields); form.reset(); setReference(false);
    app.customColumns.syncColumns();
  });
  const chooseType = event => {
    const form = event.currentTarget.form, parent = event.currentTarget.value === 'parent';
    setReference(parent);
    if (parent && !form.elements.name.value.trim()) form.elements.name.value = app.customColumns.predecessorsName(state.settingsDraft[fieldsKey(kind)]);
  };
  return (
    <form className="custom-add-form" data-add-field={kind} onSubmit={add}>
      <FieldBox label={t("Column name")} controlId={`new-column-name-${kind}`}><TextInput id={`new-column-name-${kind}`} name="name" maxLength={60} autoComplete="off" required /></FieldBox>
      <FieldBox label={t("Type")} controlId={`new-column-type-${kind}`}><Select id={`new-column-type-${kind}`} name="type" onChange={chooseType}>{app.customColumns.addableTypes(kind).map(type => <option key={type} value={type}>{t(app.columns.fieldTypeNames[type])}</option>)}</Select></FieldBox>
      {kind === 'tasks' && <FieldBox label={t("Successors column name")} controlId="new-column-child-tasks" data-child-name="" hidden={!reference}><TextInput id="new-column-child-tasks" name="childName" maxLength={60} autoComplete="off" placeholder={t("Successors")} /></FieldBox>}
      <BarButton type="submit" icon={<Icon name="column-plus" />}>{t("Add column")}</BarButton>
    </form>
  );
}
