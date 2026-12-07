// Task editor: the fields placed by the designed form layout, the others kept in a hidden pool so their values are saved unchanged.
import { Fragment, useState } from 'react';
import { flushSync } from 'react-dom';
import { ColumnSchema, RequiredFields, TaskLayout } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { CustomFieldEditor } from '../controls/CustomFieldEditor.jsx';
import { FormCodeContext, createCodeStore } from '../controls/FormCode.js';
import { RichEditor } from '../controls/RichEditor.jsx';
import { TaskGroupsPicker } from '../groups/TaskGroupsPicker.jsx';
import { HighlightPicker } from './HighlightPicker.jsx';
import { MatchPreview } from './MatchPreview.jsx';
import { TaskAttachmentSection } from './TaskAttachmentSection.jsx';
import { TaskFieldEditor } from './TaskFieldEditor.jsx';
import { TaskFormLayout } from './TaskFormLayout.jsx';

const BUILTIN_BEFORE = ['code', 'sequence', 'urgency', 'status', 'releaseDate', 'highlight', 'effort', 'hidden', 'matches'];
const BUILTIN_AFTER = ['description', 'notes', 'attachments'];

// The layout is planned once per opening, so section title ids stay stable while the form is edited.
function planForm(app) {
  const { settings } = app.state.data, layout = TaskLayout.normalizeTaskEditorLayout(settings);
  const available = new Set(TaskLayout.taskEditorFields(settings).map(field => field.id));
  const columns = app.taskForm.planTaskLayout(layout, settings, id => available.has(id));
  const placed = new Set(columns.flatMap(column => column.sections.flatMap(section => section.fields.map(field => field.id))));
  const custom = ColumnSchema.fieldsOf(settings, 'tasks');
  const pool = [...BUILTIN_BEFORE, ...custom.map(field => field.id), ...BUILTIN_AFTER].filter(id => available.has(id) && !placed.has(id));
  return { layout, columns, pool, custom: new Map(custom.map(field => [field.id, field])), required: new Set(RequiredFields.requiredOf(settings, 'tasks').filter(id => placed.has(id))) };
}

export function TaskEditor({ task, existing }) {
  const app = useApp(), { t } = useText(), [plan] = useState(() => planForm(app)), [errors, setErrors] = useState({});
  const [code] = useState(() => app.hasColumn('code') ? createCodeStore(task.code) : null);
  const { layout, columns, pool, custom, required } = plan;
  const edited = id => { if (errors[id]) flushSync(() => setErrors(({ [id]: _, ...rest }) => rest)); };
  const typed = event => {
    const id = event.target.closest?.('[data-required]')?.dataset.formField;
    if (id) edited(id);
  };
  const fieldFor = (id, place) => {
    const box = { id, required: required.has(id), error: errors[id], style: place?.style, rich: place?.rich };
    if (custom.has(id)) return <CustomFieldEditor field={custom.get(id)} record={task} box={box} onEdit={edited} />;
    if (id === 'highlight') return <HighlightPicker task={task} box={box} onEdit={edited} />;
    if (id === 'matches') return <MatchPreview task={task} box={box} />;
    if (id === 'description' || id === 'notes') return <RichEditor id={`${id}-editor`} label={id === 'notes' ? "Notes" : "Description"} html={task[id]} box={box} />;
    if (id === 'attachments') return <TaskAttachmentSection task={task} saved={existing} box={box} />;
    return <TaskFieldEditor id={id} task={task} box={box} />;
  };
  const save = app.notifier.action(async event => {
    event.preventDefault();
    const form = event.currentTarget, fields = new FormData(form), perDay = app.state.data.settings.hoursPerDay;
    const missing = app.taskForm.missingRequiredFields(form, 'tasks', {
      effort: () => Number(fields.get('days')) * perDay + Number(fields.get('hours')) <= 0,
      highlight: () => !fields.getAll('highlightId').length
    });
    flushSync(() => setErrors(Object.fromEntries(missing.map(container => [container.dataset.formField, `required-error-${app.uid()}`]))));
    if (missing.length) app.taskForm.reportMissingFields(missing, 'tasks');
    const sequence = String(fields.get('sequence') ?? '').trim();
    const item = {
      ...task, code: (fields.get('code') || '').trim(), sequence: Number(sequence),
      description: app.richText.sanitize(form.querySelector('#description-editor')?.innerHTML || ''), notes: app.richText.sanitize(form.querySelector('#notes-editor')?.innerHTML || ''),
      urgencyId: fields.get('urgencyId') || '', statusId: fields.get('statusId') || '', releaseDate: fields.get('releaseDate') || '',
      effortHours: Math.round((Number(fields.get('days')) * perDay + Number(fields.get('hours'))) * 100) / 100,
      hidden: fields.has('hidden'), customFields: app.fieldEditors.readCustomEditors(form, 'tasks')
    };
    ColumnSchema.setTaskHighlightIds(item, fields.getAll('highlightId'));
    app.rowMarks.pendingMarks.delete(item.id);
    await app.history.commit(next => {
      const index = next.tasks.findIndex(row => row.id === item.id);
      // An empty sequence takes the next free number, as for new tasks; a deleted sequence column stays empty.
      if (!sequence && app.hasColumn('sequence')) item.sequence = Math.max(0, ...next.tasks.filter(row => row.id !== item.id).map(row => row.sequence)) + 1;
      if (index >= 0) next.tasks[index] = { ...item, tagIds: next.tasks[index].tagIds }; else next.tasks.push(item);
      app.groupEditor.applyTaskGroups(next, item.id, form);
    });
    app.$('#modal').close(); app.shell.rerenderPreservingView(); app.notifier.notify("Task saved.");
  });
  const remove = () => app.modal.confirmDialog("Delete this task?", `${task.code} will be permanently deleted. Issue associations will remain available.`, async () => {
    await app.history.commit(next => { next.tasks = next.tasks.filter(row => row.id !== task.id); });
    app.shell.rerenderPreservingView(); app.notifier.notify("Task deleted.");
  });
  const style = { '--task-form-width': `${layout.width}px`, ...(layout.height ? { '--task-form-height': `${layout.height}px` } : {}) };
  const template = app.taskForm.taskLayoutTemplate(columns);
  return (
    <FormCodeContext.Provider value={code}>
      <form id="task-form" className={classes('task-form', layout.height > 0 && 'fixed-height')} style={style} onSubmit={save} onInput={typed} onChange={typed}>
        <div className="modal-heading">
          <div><div className="eyebrow">{t("TASK")}</div><h2>{t(existing ? "Edit task" : "A new direction")}</h2></div>
          <TaskGroupsPicker taskId={task.id} />
          <button type="button" className="icon-button" data-close="" aria-label={t("Close")}><Icon name="close" /></button>
        </div>
        <div className="task-edit-layout" style={template ? { gridTemplateColumns: template } : undefined}>
          {!columns.length && <p className="muted task-form-empty">{t("No fields are on this form. Add them with the form designer in Settings › Task editor layout.")}</p>}
          <TaskFormLayout columns={columns} renderField={fieldFor} />
        </div>
        <div className="task-edit-pool" hidden>{pool.map(id => <Fragment key={id}>{fieldFor(id)}</Fragment>)}</div>
        <div className="modal-actions">
          {existing && <button type="button" className="button danger" id="delete-task" onClick={remove}>{t("Delete")}</button>}
          <span className="spacer" />
          <button type="button" className="button" data-close="">{t("Cancel")}</button>
          <button type="submit" className="button primary">{t("Save task")}</button>
        </div>
      </form>
    </FormCodeContext.Provider>
  );
}
