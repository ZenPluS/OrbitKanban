// Bulk edit form, laid out like the task editor: a checkbox per field enables its controls. The controls keep their values like a
// plain form, read with FormData by bulkEdit.plan; the state mirrors the form after every input to show the chosen modes and the summary.
import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ColumnSchema, RequiredFields, TaskLayout, TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { Options } from '../kit/Options.jsx';
import { Pill } from '../kit/Pill.jsx';
import { ReferenceChips } from '../kit/ReferenceChips.jsx';
import { RichEditor } from '../controls/RichEditor.jsx';
import { TaskFormLayout } from './TaskFormLayout.jsx';

const CHOICE_ACTIONS = [['add', "＋ Add"], ['remove', "− Remove"]];

// Field ids in form order; the ones the designed layout does not place go to "Other fields".
function planBulk(app, tasks) {
  const { settings, groups = [] } = app.state.data, layout = TaskLayout.normalizeTaskEditorLayout(settings), custom = app.bulkEdit.bulkFields();
  const has = id => app.hasColumn(id), ids = type => custom.filter(field => field.type === type).map(field => field.id);
  const order = [
    ...['code', 'sequence', 'status', 'urgency', 'releaseDate', 'highlight', 'effort'].filter(has), 'hidden',
    ...custom.filter(field => !['richtext', 'multiselect', 'parent'].includes(field.type)).map(field => field.id),
    ...['description', 'notes'].filter(has), ...ids('richtext'), ...ids('parent'),
    ...(settings.tags?.length && has('tags') ? ['tags'] : []), ...ids('multiselect'), ...(groups.length ? ['groups'] : [])
  ];
  const available = new Set(order), columns = app.taskForm.planTaskLayout(layout, settings, id => available.has(id));
  const placed = new Set(columns.flatMap(column => column.sections.flatMap(section => section.fields.map(field => field.id))));
  const statuses = settings.statuses.filter(status => tasks.some(task => task.statusId === status.id));
  return { layout, columns, extra: order.filter(id => !placed.has(id)), custom: new Map(custom.map(field => [field.id, field])), statuses };
}

// What the form shows, read back from its controls.
function readForm(app, form) {
  return {
    enabled: new Set([...form.querySelectorAll('[data-bulk-enable]')].filter(toggle => toggle.checked).map(toggle => toggle.dataset.bulkEnable)),
    modes: Object.fromEntries([...form.querySelectorAll('[data-bulk-mode]')].map(select => [select.closest('[data-form-field]').dataset.formField, select.value])),
    choices: Object.fromEntries([...form.querySelectorAll('.bulk-tag input[type="hidden"]')].map(input => [input.name, input.value])),
    ids: app.bulkEdit.chosenIds(form)
  };
}

function BulkField({ id, label, className, place, view, children }) {
  const { t } = useText(), on = view.enabled.has(id);
  return (
    <fieldset className={classes('field bulk-edit-field', className, place?.rich && 'is-rich-field', on && 'is-enabled')} data-form-field={id} style={place?.style}>
      <legend><label className="bulk-enable"><input type="checkbox" data-bulk-enable={id} aria-label={`${t("Apply")}: ${label}`} /><span>{label}</span></label></legend>
      <fieldset className="bulk-field-controls" disabled={!on} inert={!on}>{children}</fieldset>
    </fieldset>
  );
}

// A mode select (hidden while the field is off or has a single mode) and the controls of the chosen mode: children(mode).
function ModeSelect({ id, label, options, name = `mode:${id}`, view }) {
  const { t } = useText();
  return (
    <select id={id === 'releaseDate' ? 'bulk-release-mode' : `bulk-mode-${id}`} name={name} aria-label={label} data-bulk-mode="" hidden={!view.enabled.has(id) || options.length === 1}>
      {options.map(([value, text]) => <option key={value} value={value}>{t(text)}</option>)}
    </select>
  );
}

function ModeField({ id, label, options, name, full, place, view, children }) {
  const mode = view.modes[id] ?? options[0][0];
  return (
    <BulkField id={id} label={label} className={classes('bulk-mode-field', full && 'full')} place={place} view={view}>
      <div className="bulk-inline"><ModeSelect id={id} label={label} options={options} name={name} view={view} />{children(mode)}</div>
    </BulkField>
  );
}

function ChoiceRows({ rows, view, onToggle }) {
  const { t } = useText();
  return rows.map(({ name, option, label }) => (
    <div key={name} className="bulk-tag">
      <Pill name={option.name} color={option.color} extra="tag-pill" />
      <input type="hidden" name={name} value={view.choices[name] ?? ''} />
      <span className="bulk-choice-actions">
        {CHOICE_ACTIONS.map(([action, text]) => <button key={action} type="button" data-bulk-choice={name} data-action={action} aria-pressed={String(view.choices[name] === action)} aria-label={`${t(text)}: ${label}`} onClick={() => onToggle(name, action)}>{t(text)}</button>)}
      </span>
    </div>
  ));
}

// Tasks of a predecessor change, chosen in the task menu and sent as ref:<field> inputs.
function BulkReference({ field }) {
  const app = useApp(), { t } = useText(), [values, setValues] = useState([]), tasks = app.cells.referenceTasks(values);
  const open = event => {
    const button = event.currentTarget, form = button.form;
    app.tagMenu.openTagMenu(button, {
      field, form, values, emptyLabel: t("No tasks available."),
      options: app.state.data.tasks.map(task => ({ id: task.id, html: `<span class="reference-option">${app.cells.referenceChips([task], false)}<span>${app.esc(app.richText.plain(task.description))}</span></span>`, search: [app.cells.referenceName(task), task.code, app.richText.plain(task.description)].join(' ').toLowerCase() })),
      apply: async (_added, _removed, chosen) => {
        flushSync(() => setValues(chosen));
        form.dispatchEvent(new Event('change'));
      }
    });
  };
  return (
    <>
      <button type="button" className="task-tags-button reference-picker" data-choice-picker={`bulk:${field.id}`} data-own-picker="" data-bulk-reference={field.id} aria-haspopup="dialog" aria-expanded="false" aria-label={field.name} onClick={open}>
        <span className="tag-chips">{tasks.length ? <ReferenceChips tasks={tasks} interactive={false} /> : <span className="muted">+ {t("Choose tasks")}</span>}</span>
        <Icon name="chevron-down" />
      </button>
      {values.map(id => <input key={id} type="hidden" name={`ref:${field.id}`} value={id} />)}
    </>
  );
}

function TaskItem({ task, show }) {
  const app = useApp(), status = app.statusOf(task);
  return (
    <label className={classes('bulk-item', task.hidden && 'is-hidden')}>
      <input type="checkbox" name="taskIds" value={task.id} data-status={task.statusId} defaultChecked />
      <strong>{app.taskFilter.recordLabel(task)}</strong>
      {show.description && <span className="bulk-desc">{app.richText.plain(task.description)}</span>}
      {show.status && <Pill name={status.name} color={status.color} />}
      {show.releaseDate && <span className="bulk-date" style={{ '--date': task.releaseDate ? TaskOrder.dateColor(task.releaseDate) : '#929bb2' }}><Icon name="calendar" />{app.presenter.formatDate(task.releaseDate)}</span>}
    </label>
  );
}

export function BulkEditor({ tasks, context }) {
  const app = useApp(), { t } = useText(), form = useRef(null), [plan] = useState(() => planBulk(app, tasks));
  const [view, setView] = useState(() => ({ enabled: new Set(), modes: {}, choices: {}, ids: tasks.map(task => task.id), pending: 0 }));
  const { settings } = app.state.data, { layout, columns, extra, custom, statuses } = plan;
  const required = id => RequiredFields.isRequired(settings, 'tasks', id), clear = id => required(id) ? [] : [['clear', "Clear"]];
  const name = id => app.columns.columnName(id), fill = (text, ...values) => app.transfer.fillText(text, ...values);
  // The plan reads FormData, which skips the disabled fieldsets: it runs once the enabled fields are drawn.
  const refresh = () => {
    flushSync(() => setView(current => ({ ...current, ...readForm(app, form.current) })));
    let pending = 0;
    try { pending = app.bulkEdit.plan(form.current, app.bulkEdit.chosenIds(form.current)).steps.length; } catch { pending = 1; }
    flushSync(() => setView(current => ({ ...current, pending })));
  };
  // Native listeners also receive the change events dispatched on the form itself (reference picker, scripted changes).
  useLayoutEffect(() => {
    const element = form.current;
    element.addEventListener('input', refresh);
    element.addEventListener('change', refresh);
    return () => { element.removeEventListener('input', refresh); element.removeEventListener('change', refresh); };
  }, []);
  const toggleChoice = (input, action) => {
    const element = form.current.elements[input];
    element.value = element.value === action ? '' : action;
    refresh();
  };
  const selectTasks = keep => {
    form.current.querySelectorAll('input[name="taskIds"]').forEach(box => { box.checked = keep(box); });
    refresh();
  };
  const chosen = new Set(view.ids), count = view.ids.length, mode = id => view.modes[id];
  const show = { description: app.hasColumn('description'), status: app.hasColumn('status'), releaseDate: app.hasColumn('releaseDate') };
  // The task rows never change while the form is open, so the redraws after each input skip them.
  const items = useMemo(() => tasks.map(task => <TaskItem key={task.id} task={task} show={show} />), []);
  const releaseMode = mode('releaseDate') ?? 'set', dated = tasks.filter(task => chosen.has(task.id) && task.releaseDate).length;
  const choiceRows = (field, rows, className) => (
    <BulkField id={field} label={rows.label} className={className} place={rows.place} view={view}>
      <div className="bulk-tag-grid"><ChoiceRows rows={rows.items} view={view} onToggle={toggleChoice} /></div>
    </BulkField>
  );
  const richField = (id, label, editorId, place) => {
    const shown = ['replace', 'append'].includes(mode(id) ?? 'replace');
    return (
      <BulkField id={id} label={label} className="full bulk-rich" place={place} view={view}>
        <ModeSelect id={id} label={label} options={[['replace', "Replace the text"], ['append', "Add at the end"], ...clear(id)]} view={view} />
        <div className="bulk-rich-editor" data-bulk-show="replace append" hidden={!shown}><RichEditor id={editorId} label="Text to apply" html="" disabled={!view.enabled.has(id)} /></div>
      </BulkField>
    );
  };
  const customField = (field, place) => {
    const id = field.id, own = { id, label: field.name, place, view };
    if (field.type === 'richtext') return richField(id, field.name, `bulk-editor-${id}`, place);
    if (field.type === 'multiselect') return choiceRows(id, { label: field.name, place, items: ColumnSchema.choices(field).map((option, index) => ({ name: `choice:${id}:${index}`, option, label: `${field.name}: ${option.name}` })) }, 'full bulk-choices');
    if (field.type === 'parent') return (
      <ModeField {...own} options={[['add', "Add predecessors"], ['remove', "Remove predecessors"], ['replace', "Replace predecessors"], ...clear(id)]} full>
        {current => <div className="bulk-reference-picker" data-bulk-show="add remove replace" hidden={!['add', 'remove', 'replace'].includes(current)}><BulkReference field={field} /></div>}
      </ModeField>
    );
    const clearOption = !required(id) && <option value="__clear">{t("Clear")}</option>;
    if (field.type === 'select') return <BulkField {...own}><select name={`value:${id}`} aria-label={field.name}>{ColumnSchema.choices(field).map(option => <option key={option.id} value={option.id}>{option.name}</option>)}{clearOption}</select></BulkField>;
    if (field.type === 'boolean') return <BulkField {...own}><select name={`value:${id}`} aria-label={field.name}><option value="true">{t("Yes")}</option><option value="false">{t('No')}</option>{clearOption}</select></BulkField>;
    const type = field.type === 'date' ? 'date' : ['number', 'effort'].includes(field.type) ? 'number' : 'text';
    const attributes = type === 'number' ? { step: 'any', min: field.type === 'effort' ? '0' : undefined } : type === 'text' ? { maxLength: 2000, autoComplete: 'off', spellCheck: 'false' } : {};
    const hint = field.type === 'effort' ? t("Value in hours") : fill("New value of {0}", field.name);
    return (
      <ModeField {...own} options={[['set', "Set a value"], ...clear(id)]}>
        {current => <input name={`value:${id}`} type={type} {...attributes} aria-label={hint} title={hint} data-bulk-show="set" hidden={current !== 'set'} />}
      </ModeField>
    );
  };
  const unit = (input, label, current) => <label className="bulk-unit" data-bulk-show="set" hidden={current !== 'set'}><input name={input} type="number" min="0" step="0.01" defaultValue="0" /><span>{t(label)}</span></label>;
  const fieldFor = (id, place) => {
    const own = { id, label: name(id), place, view };
    switch (id) {
      case 'code': return (
        <ModeField {...own} options={[['set', "Set a value"], ...clear('code')]}>
          {current => <input name="value:code" maxLength={200} autoComplete="off" spellCheck="false" aria-label={t("New portal code")} title={t("New portal code")} data-bulk-show="set" hidden={current !== 'set'} />}
        </ModeField>
      );
      case 'sequence': return (
        <ModeField {...own} options={[['renumber', "Renumber in list order"]]}>
          {current => <input name="value:sequence" type="number" min="0" step="1" defaultValue={Math.min(...tasks.map(task => task.sequence))} aria-label={t("First number")} title={t("First number")} data-bulk-show="renumber" hidden={current !== 'renumber'} />}
        </ModeField>
      );
      case 'status': return <BulkField {...own}><select name="statusId" aria-label={own.label}><Options items={settings.statuses} /></select></BulkField>;
      case 'urgency': return <BulkField {...own}><select name="urgencyId" aria-label={own.label}><Options items={settings.urgencies} /></select></BulkField>;
      case 'releaseDate': return (
        <ModeField {...own} name="releaseMode" options={[['set', "Set a date"], ['shift', "Move by N days"], ...clear('releaseDate')]}>
          {current => <>
            <input type="date" name="releaseDate" aria-label={t("New release date")} data-bulk-show="set" hidden={current !== 'set'} />
            <input type="number" name="shiftDays" step="1" defaultValue="7" aria-label={t("Days to move (negative to bring forward)")} data-bulk-show="shift" hidden={current !== 'shift'} />
            <small id="bulk-release-hint">{current === 'shift' ? fill("Only tasks with a date: {0} of {1}.", dated, count) : ''}</small>
          </>}
        </ModeField>
      );
      case 'highlight': return (
        <BulkField {...own}>
          <select name="highlightId" aria-label={own.label}><Options items={app.presenter.highlightsOf()} />{!required('highlight') && <option value="__none">{t("No highlight")}</option>}</select>
        </BulkField>
      );
      case 'effort': return (
        <ModeField {...own} options={[['set', "Set a value"], ...clear('effort')]} full>
          {current => <>{unit('effortDays', "Days", current)}{unit('effortHours', "Hours", current)}<small className="bulk-unit-hint" data-bulk-show="set" hidden={current !== 'set'}>{fill("1 day = {0} hours", settings.hoursPerDay)}</small></>}
        </ModeField>
      );
      case 'hidden': return (
        <BulkField {...own} label={t("Visibility in the list")}>
          <select name="hidden" aria-label={t("Visibility in the list")}><option value="hide">{t("Hide from the list")}</option><option value="show">{t("Show in the list")}</option></select>
        </BulkField>
      );
      case 'description': case 'notes': return richField(id, own.label, `bulk-${id}-editor`, place);
      case 'tags': return choiceRows('tags', { label: t("Tags"), place, items: settings.tags.map(tag => ({ name: `tag:${tag.id}`, option: tag, label: fill('Tag {0}', tag.name) })) }, 'full bulk-tags');
      case 'groups': return choiceRows('groups', { label: app.sections.nameOf('groups'), place, items: app.state.data.groups.map(group => ({ name: `group:${group.id}`, option: group, label: fill("Group {0}", group.name) })) }, 'full bulk-groups');
      default: return customField(custom.get(id), place);
    }
  };
  const others = extra.length > 0 && (
    <section className="task-form-section bulk-extra">
      <h3 className="task-form-section-title">{t("Other fields")}</h3>
      {extra.map(id => <Fragment key={id}>{fieldFor(id)}</Fragment>)}
    </section>
  );
  const save = app.notifier.action(async event => {
    event.preventDefault();
    await app.bulkEdit.apply(event.currentTarget);
  });
  const style = { '--task-form-width': `${layout.width}px`, ...(layout.height ? { '--task-form-height': `${layout.height}px` } : {}) };
  return (
    <form ref={form} id="bulk-form" className={classes('task-form bulk-form', layout.height > 0 && 'fixed-height')} noValidate style={style} onSubmit={save}>
      <div className="modal-heading">
        <div><div className="eyebrow">{app.sections.nameOf('tasks')}</div><h2>{t("Bulk edit")}</h2></div>
        <button type="button" className="icon-button" data-close="" aria-label={t("Close")}><Icon name="close" /></button>
      </div>
      <div className="bulk-body">
        {context && <p className="section-description">{context}</p>}
        <p className="bulk-help">{t("Check the fields to change. Unchecked fields stay unchanged.")}</p>
        <details className="bulk-targets">
          <summary>{t("Tasks involved")} <span id="bulk-target-count">{fill("{0} selected", count)}</span></summary>
          <div className="bulk-targets-head">
            <span className="bulk-quick">
              {show.status && statuses.length > 1 && statuses.map(status => (
                <button key={status.id} type="button" className="bulk-status-chip" data-bulk-status={status.id} style={{ '--pill': status.color }} title={fill("Select only: {0}", status.name)}
                  aria-pressed={String(tasks.every(task => chosen.has(task.id) === (task.statusId === status.id)))} onClick={() => selectTasks(box => box.dataset.status === status.id)}>{status.name}</button>
              ))}
              <button type="button" className="unsaved-link" data-bulk-all="1" onClick={() => selectTasks(() => true)}>{t("Select all")}</button>
              <button type="button" className="unsaved-link" data-bulk-all="0" onClick={() => selectTasks(() => false)}>{t("Deselect all")}</button>
            </span>
          </div>
          <div className="bulk-list">{items}</div>
        </details>
        <div className="task-edit-layout bulk-fields" style={{ gridTemplateColumns: columns.length ? app.taskForm.taskLayoutTemplate(columns) : 'minmax(0, 1fr)' }}>
          <TaskFormLayout columns={columns} renderField={fieldFor} extra={others} />
          {!columns.length && others}
        </div>
      </div>
      <p className="bulk-summary" id="bulk-summary" aria-live="polite">{!count ? t("Select at least one task.") : view.pending ? fill("Changes will be applied to {0}.", app.plural(count, "tasks")) : fill("{0} ready: choose what to change.", app.plural(count, "tasks"))}</p>
      <div className="modal-actions">
        <button type="button" className="button danger" id="bulk-delete" disabled={!count} onClick={() => app.bulkEdit.deleteTasks(form.current, tasks)}>{t("Delete…")}</button>
        <span className="spacer" />
        <button type="button" className="button" data-close="">{t("Cancel")}</button>
        <button type="submit" className="button primary" id="bulk-apply" disabled={!count || !view.pending}>{t("Apply")}</button>
      </div>
    </form>
  );
}
