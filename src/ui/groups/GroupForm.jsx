// Editor of a group activity: name, color, description and member tasks, filtered by words and by the chosen ones.
import { memo, useCallback, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button, Checkbox } from '@fluentui/react-components';
import { TaskGroups } from '../shared.js';
import { RichEditor } from '../controls/RichEditor.jsx';
import { ColorControl } from '../kit/ColorControl.jsx';
import { DangerButton } from '../kit/DangerButton.jsx';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { Pill } from '../kit/Pill.jsx';
import { classes } from '../kit/classes.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

// Member task row, the label of its checkbox; the filter matches its search text, the legacy data-search attribute. A row redraws
// only when it is checked or filtered.
const TaskOption = memo(function TaskOption({ row, checked, shown, onToggle }) {
  const app = useApp(), { task, label, description, status } = row;
  return (
    <label className={classes('group-task-option', task.hidden && 'is-hidden')} data-search={row.search} hidden={!shown}>
      <Checkbox name="taskIds" value={task.id} checked={checked} onChange={(_event, data) => onToggle(task.id, data.checked === true)} />
      <strong>{label}</strong><span className="group-task-desc">{description}</span>{app.hasColumn('status') && <Pill name={status.name} color={status.color} />}
    </label>
  );
});

const taskRow = (app, task) => {
  const label = app.taskFilter.recordLabel(task), description = app.hasColumn('description') ? app.richText.plain(task.description) : '', status = app.statusOf(task);
  const search = [label, task.code, description, app.hasColumn('releaseDate') && task.releaseDate ? `${task.releaseDate} ${app.presenter.formatDate(task.releaseDate)}` : '', app.hasColumn('status') ? status.name : ''].join(' ').toLocaleLowerCase();
  return { task, label, description, status, search };
};
export function GroupForm({ group, existing }) {
  const app = useApp(), { t, fill } = useText();
  // Rows, membership and the editable fields are taken when the dialog opens; later redraws keep what the user changed.
  const [rows] = useState(() => app.taskList.sortedRows(app.state.data.tasks).map(task => taskRow(app, task)));
  // Like the legacy count of checked boxes, members whose task no longer exists are not chosen.
  const [chosen, setChosen] = useState(() => new Set(rows.map(row => row.task.id).filter(id => group.taskIds.includes(id)))), [query, setQuery] = useState(''), [selectedOnly, setSelectedOnly] = useState(false), [color, setColor] = useState(group.color);
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const toggle = useCallback((id, checked) => flushSync(() => setChosen(previous => {
    const next = new Set(previous);
    if (checked) next.add(id); else next.delete(id);
    return next;
  })), []);
  const submit = app.notifier.action(event => {
    event.preventDefault();
    return app.groupEditor.saveGroup(event.currentTarget, group.id);
  });
  return (
    <form id="group-form" className="group-form" onSubmit={submit}>
      <DialogHeading eyebrow={t("GROUP")} title={t(existing ? "Edit group" : "New group")} />
      <div className="form-grid group-form-grid">
        <FieldBox label={t("Group name")}><TextInput name="name" maxLength={TaskGroups.NAME_MAX} required autoComplete="off" defaultValue={group.name} /></FieldBox>
        <FieldBox label={t("Color")} controlId="group-color"><ColorControl color={color} label={t("Group")} showValue id="group-color" onColor={setColor} /></FieldBox>
        <RichEditor id="group-description-editor" label="Description" html={group.description} />
        <fieldset className="field full group-task-picker">
          <legend>{t("Tasks of the group")}</legend>
          <div className="group-task-tools">
            <TextInput className="group-task-filter" type="search" id="group-task-search" autoComplete="off" placeholder={t("Search tasks…")} aria-label={t("Search tasks…")} contentBefore={<Icon name="search" />}
              onInput={event => flushSync(() => setQuery(event.target.value))} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} />
            <Checkbox className="group-selected-only" id="group-selected-only" label={t("Selected only")} onChange={(_event, data) => flushSync(() => setSelectedOnly(data.checked === true))} />
            <output id="group-task-count" aria-live="polite">{fill("{0} selected", chosen.size)}</output>
          </div>
          <div className="group-task-options" id="group-task-options">
            {rows.length ? rows.map(row => <TaskOption key={row.task.id} row={row} checked={chosen.has(row.task.id)} shown={words.every(word => row.search.includes(word)) && (!selectedOnly || chosen.has(row.task.id))} onToggle={toggle} />) : <p className="muted">{t("No tasks available.")}</p>}
          </div>
        </fieldset>
      </div>
      <div className="modal-actions">
        {existing && <DangerButton id="delete-group" onClick={() => app.groupEditor.deleteGroup(existing)}>{t("Delete")}</DangerButton>}
        <span className="spacer" />
        <Button type="button" data-close="">{t("Cancel")}</Button>
        <Button type="submit" appearance="primary">{t("Save group")}</Button>
      </div>
    </form>
  );
}
