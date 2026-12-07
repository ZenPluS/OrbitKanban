// Bulk edit form, laid out like the task editor: one card per field with a checkbox that turns its controls on; while a field is
// off its card only says what the chosen tasks hold today. The controls keep their values like a plain form, read with FormData by
// bulkEdit.plan; the state mirrors the form after every input to show the chosen modes, the summary and the chosen tasks.
import { Fragment, memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button, Checkbox, Link, Select, ToggleButton } from '@fluentui/react-components';
import { ColumnSchema, RequiredFields, TaskLayout, TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { DangerButton } from '../kit/DangerButton.jsx';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { Options } from '../kit/Options.jsx';
import { Pill } from '../kit/Pill.jsx';
import { ReferenceChips } from '../kit/ReferenceChips.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { RichEditor } from '../controls/RichEditor.jsx';
import { TaskFormLayout } from './TaskFormLayout.jsx';

const CHOICE_ACTIONS = [['add', "＋ Add"], ['remove', "− Remove"]];
const SUMMARY_LENGTH = 48;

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
  const available = new Set(order);
  // Without the stretching rows of the task editor, a switched-off description or note stays as small as the other cards.
  const columns = app.taskForm.planTaskLayout(layout, settings, id => available.has(id))
    .map(column => ({ ...column, sections: column.sections.map(section => ({ ...section, rows: undefined })) }));
  const placed = new Set(columns.flatMap(column => column.sections.flatMap(section => section.fields.map(field => field.id))));
  const statuses = settings.statuses.filter(status => tasks.some(task => task.statusId === status.id));
  return { layout, columns, order, extra: order.filter(id => !placed.has(id)), custom: new Map(custom.map(field => [field.id, field])), statuses };
}

// What a field holds today for one task, as text: the line of a field left off compares these across the chosen tasks.
function valueText(app, t, custom, id, task) {
  const names = items => items.map(item => item.name).join(', ');
  switch (id) {
    case 'code': return task.code;
    case 'sequence': return `#${task.sequence}`;
    case 'status': return app.statusOf(task).name;
    case 'urgency': return app.urgencyOf(task).name;
    case 'releaseDate': return task.releaseDate ? app.presenter.formatDate(task.releaseDate) : '';
    case 'highlight': return names(app.presenter.taskHighlights(task));
    case 'effort': return task.effortHours > 0 ? app.presenter.effort(task.effortHours) : '';
    case 'hidden': return t(task.hidden ? "Hidden" : "Visible");
    case 'description': case 'notes': return app.richText.plain(task[id] || '');
    case 'tags': return names(app.presenter.tagsOf(task));
    case 'groups': return names((app.state.data.groups || []).filter(group => group.taskIds.includes(task.id)));
    default: {
      const field = custom.get(id);
      return field ? app.cells.customText(app.cells.customValue(task, field), field) : '';
    }
  }
}

function unchangedText(texts, t, fill) {
  const distinct = new Set(texts.map(text => String(text).replace(/\s+/g, ' ').trim()));
  if (!distinct.size) return t("Unchanged");
  if (distinct.size > 1) return fill("Unchanged · {0} different values", distinct.size);
  const [only] = distinct;
  return fill("Unchanged · {0}", !only ? '—' : only.length > SUMMARY_LENGTH ? `${only.slice(0, SUMMARY_LENGTH - 1)}…` : only);
}

const sameList = (left, right) => left.length === right.length && left.every((item, index) => item === right[index]);

// What the form shows, read back from its controls.
function readForm(app, form) {
  return {
    enabled: new Set([...form.querySelectorAll('[data-bulk-enable]')].filter(toggle => toggle.checked).map(toggle => toggle.dataset.bulkEnable)),
    modes: Object.fromEntries([...form.querySelectorAll('[data-bulk-mode]')].map(control => [control.closest('[data-form-field]').dataset.formField, control.value])),
    choices: Object.fromEntries([...form.querySelectorAll('[data-bulk-choice-value]')].map(input => [input.name, input.value])),
    ids: app.bulkEdit.chosenIds(form)
  };
}

// The checkbox turns the field on; a field left off is a disabled fieldset, so FormData and the plan leave it out.
function BulkField({ id, label, className, place, view, children }) {
  const { t } = useText(), on = view.enabled.has(id);
  return (
    <fieldset className={classes('field bulk-edit-field', className, place?.rich && 'is-rich-field', on && 'is-enabled')} data-form-field={id} style={place?.style}>
      <legend className="bulk-edit-head">
        <Checkbox className="bulk-enable" data-bulk-enable={id} aria-label={`${t("Apply")}: ${label}`} label={label} />
        {!on && <span className="bulk-unchanged" data-bulk-unchanged={id} title={view.unchanged[id]}>{view.unchanged[id]}</span>}
      </legend>
      <fieldset className="bulk-field-controls" disabled={!on} inert={!on} hidden={!on}>{children}</fieldset>
    </fieldset>
  );
}

// The changes a field offers: a select, or a hidden input when there is a single one.
function ModeSelect({ id, label, options, name = `mode:${id}` }) {
  const { t } = useText();
  if (options.length === 1) return <input type="hidden" name={name} value={options[0][0]} data-bulk-mode="" />;
  return (
    <Select className="bulk-mode" id={id === 'releaseDate' ? 'bulk-release-mode' : `bulk-mode-${id}`} name={name} aria-label={label} data-bulk-mode="">
      {options.map(([value, text]) => <option key={value} value={value}>{t(text)}</option>)}
    </Select>
  );
}

// Controls shown only for some changes of their field (data-bulk-show lists them).
function Shown({ mode, modes, className, children }) {
  return <div className={classes('bulk-show', className)} data-bulk-show={modes.join(' ')} hidden={!modes.includes(mode)}>{children}</div>;
}

function ModeField({ id, label, options, name, full, place, view, children }) {
  const mode = view.modes[id] ?? options[0][0];
  return (
    <BulkField id={id} label={label} className={classes('bulk-mode-field', full && 'full')} place={place} view={view}>
      <div className="bulk-inline"><ModeSelect id={id} label={label} options={options} name={name} />{children(mode)}</div>
    </BulkField>
  );
}

function ChoiceRows({ rows, view, onToggle }) {
  const { t } = useText();
  return rows.map(({ name, option, label }) => (
    <div key={name} className="bulk-tag">
      <Pill name={option.name} color={option.color} extra="tag-pill" />
      <input type="hidden" name={name} value={view.choices[name] ?? ''} data-bulk-choice-value="" />
      <span className="bulk-choice-actions">
        {CHOICE_ACTIONS.map(([action, text]) => (
          <ToggleButton key={action} type="button" size="small" checked={view.choices[name] === action} data-bulk-choice={name} data-action={action} aria-label={`${t(text)}: ${label}`} onClick={() => onToggle(name, action)}>{t(text)}</ToggleButton>
        ))}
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

// One chosen task: the row is the label of its checkbox. The rows redraw only when their own checkbox changes.
const TaskItem = memo(function TaskItem({ task, show, checked, onToggle }) {
  const app = useApp(), status = app.statusOf(task);
  return (
    <label className={classes('bulk-item', task.hidden && 'is-hidden', !checked && 'is-off')}>
      <Checkbox name="taskIds" value={task.id} data-status={task.statusId} checked={checked} onChange={(_event, data) => onToggle(task.id, data.checked === true)} />
      <strong>{app.taskFilter.recordLabel(task)}</strong>
      {show.description && <span className="bulk-desc">{app.richText.plain(task.description)}</span>}
      {show.status && <Pill name={status.name} color={status.color} />}
      {show.releaseDate && <span className="bulk-date" style={{ '--date': task.releaseDate ? TaskOrder.dateColor(task.releaseDate) : '#929bb2' }}><Icon name="calendar" />{app.presenter.formatDate(task.releaseDate)}</span>}
    </label>
  );
});

export function BulkEditor({ tasks, context }) {
  const app = useApp(), { t, fill } = useText(), form = useRef(null), [plan] = useState(() => planBulk(app, tasks));
  const [state, setState] = useState(() => ({ enabled: new Set(), modes: {}, choices: {}, ids: tasks.map(task => task.id), pending: 0 }));
  const { settings } = app.state.data, { layout, columns, order, extra, custom, statuses } = plan;
  const required = id => RequiredFields.isRequired(settings, 'tasks', id), clear = id => required(id) ? [] : [['clear', "Clear"]];
  const name = id => app.columns.columnName(id);
  // The plan reads FormData, which skips the disabled fieldsets: it runs once the enabled fields are drawn.
  const refresh = () => {
    const read = readForm(app, form.current);
    flushSync(() => setState(current => ({ ...current, ...read, ids: sameList(current.ids, read.ids) ? current.ids : read.ids })));
    let pending = 0;
    try { pending = app.bulkEdit.plan(form.current, app.bulkEdit.chosenIds(form.current)).steps.length; } catch { pending = 1; }
    flushSync(() => setState(current => ({ ...current, pending })));
  };
  // Native listeners also receive the change events dispatched on the form itself (reference picker, scripted changes). A checkbox
  // fires them after its click, which Fluent has already handled, so the form is never read before a checkbox shows its new state.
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
  // The task checkboxes are controlled: a click updates the chosen ids before the form is read again.
  const toggleTask = useCallback((id, on) => setState(current => ({ ...current, ids: on ? [...current.ids, id] : current.ids.filter(item => item !== id) })), []);
  const selectTasks = keep => {
    flushSync(() => setState(current => ({ ...current, ids: tasks.filter(keep).map(task => task.id) })));
    refresh();
  };
  const chosen = useMemo(() => new Set(state.ids), [state.ids]), count = state.ids.length, mode = id => state.modes[id];
  const unchanged = useMemo(() => {
    const selected = tasks.filter(task => chosen.has(task.id));
    return Object.fromEntries(order.map(id => [id, unchangedText(selected.map(task => valueText(app, t, custom, id, task)), t, fill)]));
  }, [chosen]);
  const view = { ...state, unchanged };
  const show = useMemo(() => ({ description: app.hasColumn('description'), status: app.hasColumn('status'), releaseDate: app.hasColumn('releaseDate') }), []);
  const dated = tasks.filter(task => chosen.has(task.id) && task.releaseDate).length;
  const choiceRows = (field, rows, className) => (
    <BulkField id={field} label={rows.label} className={className} place={rows.place} view={view}>
      <div className="bulk-tag-grid"><ChoiceRows rows={rows.items} view={view} onToggle={toggleChoice} /></div>
    </BulkField>
  );
  const richField = (id, label, editorId, place) => (
    <BulkField id={id} label={label} className="full bulk-rich" place={place} view={view}>
      <ModeSelect id={id} label={label} options={[['replace', "Replace the text"], ['append', "Add at the end"], ...clear(id)]} />
      <Shown mode={mode(id) ?? 'replace'} modes={['replace', 'append']} className="bulk-rich-editor"><RichEditor id={editorId} label="Text to apply" html="" disabled={!view.enabled.has(id)} /></Shown>
    </BulkField>
  );
  const customField = (field, place) => {
    const id = field.id, own = { id, label: field.name, place, view };
    if (field.type === 'richtext') return richField(id, field.name, `bulk-editor-${id}`, place);
    if (field.type === 'multiselect') return choiceRows(id, { label: field.name, place, items: ColumnSchema.choices(field).map((option, index) => ({ name: `choice:${id}:${index}`, option, label: `${field.name}: ${option.name}` })) }, 'full bulk-choices');
    if (field.type === 'parent') return (
      <ModeField {...own} options={[['add', "Add predecessors"], ['remove', "Remove predecessors"], ['replace', "Replace predecessors"], ...clear(id)]} full>
        {current => <Shown mode={current} modes={['add', 'remove', 'replace']} className="bulk-reference-picker"><BulkReference field={field} /></Shown>}
      </ModeField>
    );
    const clearOption = !required(id) && <option value="__clear">{t("Clear")}</option>;
    if (field.type === 'select') return <BulkField {...own}><Select name={`value:${id}`} aria-label={field.name}><Options items={ColumnSchema.choices(field)} />{clearOption}</Select></BulkField>;
    if (field.type === 'boolean') return <BulkField {...own}><Select name={`value:${id}`} aria-label={field.name}><option value="true">{t("Yes")}</option><option value="false">{t('No')}</option>{clearOption}</Select></BulkField>;
    const type = field.type === 'date' ? 'date' : ['number', 'effort'].includes(field.type) ? 'number' : 'text';
    const attributes = type === 'number' ? { step: 'any', min: field.type === 'effort' ? '0' : undefined } : type === 'text' ? { maxLength: 2000, autoComplete: 'off', spellCheck: false } : {};
    const hint = field.type === 'effort' ? t("Value in hours") : fill("New value of {0}", field.name);
    return (
      <ModeField {...own} options={[['set', "Set a value"], ...clear(id)]}>
        {current => <Shown mode={current} modes={['set']} className="bulk-value"><TextInput name={`value:${id}`} type={type} {...attributes} aria-label={hint} placeholder={hint} title={hint} /></Shown>}
      </ModeField>
    );
  };
  const unit = (input, label) => <TextInput className="bulk-unit" name={input} type="number" min="0" step="0.01" defaultValue="0" aria-label={t(label)} contentAfter={<span className="bulk-unit-label">{t(label)}</span>} />;
  const fieldFor = (id, place) => {
    const own = { id, label: name(id), place, view };
    switch (id) {
      case 'code': return (
        <ModeField {...own} options={[['set', "Set a value"], ...clear('code')]}>
          {current => <Shown mode={current} modes={['set']} className="bulk-value"><TextInput name="value:code" maxLength={200} autoComplete="off" spellCheck={false} aria-label={t("New portal code")} placeholder={t("New portal code")} title={t("New portal code")} /></Shown>}
        </ModeField>
      );
      case 'sequence': return (
        <ModeField {...own} options={[['renumber', "Renumber in list order"]]}>
          {current => (
            <Shown mode={current} modes={['renumber']} className="bulk-sequence">
              <span className="bulk-hint">{t("Renumber in list order")}</span>
              <label className="bulk-number"><span>{t("First number")}</span><TextInput name="value:sequence" type="number" min="0" step="1" defaultValue={String(Math.min(...tasks.map(task => task.sequence)))} aria-label={t("First number")} /></label>
            </Shown>
          )}
        </ModeField>
      );
      case 'status': return <BulkField {...own}><Select name="statusId" aria-label={own.label}><Options items={settings.statuses} /></Select></BulkField>;
      case 'urgency': return <BulkField {...own}><Select name="urgencyId" aria-label={own.label}><Options items={settings.urgencies} /></Select></BulkField>;
      case 'releaseDate': return (
        <ModeField {...own} name="releaseMode" options={[['set', "Set a date"], ['shift', "Move by N days"], ...clear('releaseDate')]}>
          {current => <>
            <Shown mode={current} modes={['set']} className="bulk-value"><TextInput type="date" name="releaseDate" aria-label={t("New release date")} /></Shown>
            <Shown mode={current} modes={['shift']} className="bulk-value"><TextInput type="number" name="shiftDays" step="1" defaultValue="7" aria-label={t("Days to move (negative to bring forward)")} title={t("Days to move (negative to bring forward)")} /></Shown>
            {current === 'shift' && <small className="bulk-hint" id="bulk-release-hint">{fill("Only tasks with a date: {0} of {1}.", dated, count)}</small>}
          </>}
        </ModeField>
      );
      case 'highlight': return (
        <BulkField {...own}>
          <Select name="highlightId" aria-label={own.label}><Options items={app.presenter.highlightsOf()} />{!required('highlight') && <option value="__none">{t("No highlight")}</option>}</Select>
        </BulkField>
      );
      case 'effort': return (
        <ModeField {...own} options={[['set', "Set a value"], ...clear('effort')]} full>
          {current => (
            <Shown mode={current} modes={['set']} className="bulk-effort">
              <div className="bulk-units">{unit('effortDays', "Days")}{unit('effortHours', "Hours")}</div>
              <small className="bulk-hint">{fill("1 day = {0} hours", settings.hoursPerDay)}</small>
            </Shown>
          )}
        </ModeField>
      );
      case 'hidden': return (
        <BulkField {...own} label={t("Visibility in the list")}>
          <Select name="hidden" aria-label={t("Visibility in the list")}><option value="hide">{t("Hide from the list")}</option><option value="show">{t("Show in the list")}</option></Select>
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
      <DialogHeading eyebrow={app.sections.nameOf('tasks').toLocaleUpperCase()} title={t("Bulk edit")} />
      <div className="bulk-body">
        {context && <p className="section-description">{context}</p>}
        <p className="bulk-help">{t("Check the fields to change. Unchecked fields stay unchanged.")}</p>
        <details className="bulk-targets">
          <summary><Icon name="chevron-down" /><span>{t("Tasks involved")}</span><span id="bulk-target-count">{fill("{0} selected", count)}</span></summary>
          <div className="bulk-targets-head">
            <span className="bulk-quick">
              {show.status && statuses.length > 1 && statuses.map(status => (
                <ToggleButton key={status.id} type="button" size="small" shape="circular" className="bulk-status-chip" data-bulk-status={status.id} title={fill("Select only: {0}", status.name)}
                  checked={tasks.every(task => chosen.has(task.id) === (task.statusId === status.id))} icon={<i className="bulk-status-dot" style={{ '--pill': status.color }} />}
                  onClick={() => selectTasks(task => task.statusId === status.id)}>{status.name}</ToggleButton>
              ))}
              <Link as="button" type="button" data-bulk-all="1" onClick={() => selectTasks(() => true)}>{t("Select all")}</Link>
              <Link as="button" type="button" data-bulk-all="0" onClick={() => selectTasks(() => false)}>{t("Deselect all")}</Link>
            </span>
          </div>
          <div className="bulk-list">{tasks.map(task => <TaskItem key={task.id} task={task} show={show} checked={chosen.has(task.id)} onToggle={toggleTask} />)}</div>
        </details>
        <div className="task-edit-layout bulk-fields" style={{ gridTemplateColumns: columns.length ? app.taskForm.taskLayoutTemplate(columns) : 'minmax(0, 1fr)' }}>
          <TaskFormLayout columns={columns} renderField={fieldFor} extra={others} />
          {!columns.length && others}
        </div>
      </div>
      <p className="bulk-summary" id="bulk-summary" aria-live="polite">{!count ? t("Select at least one task.") : view.pending ? fill("Changes will be applied to {0}.", app.plural(count, "tasks")) : fill("{0} ready: choose what to change.", app.plural(count, "tasks"))}</p>
      <div className="modal-actions">
        <DangerButton id="bulk-delete" disabled={!count} onClick={() => app.bulkEdit.deleteTasks(form.current, tasks)}>{t("Delete…")}</DangerButton>
        <span className="spacer" />
        <Button type="button" data-close="">{t("Cancel")}</Button>
        <Button type="submit" appearance="primary" id="bulk-apply" disabled={!count || !view.pending}>{t("Apply")}</Button>
      </div>
    </form>
  );
}
