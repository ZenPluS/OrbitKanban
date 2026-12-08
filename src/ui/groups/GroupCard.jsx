// Card of a group activity: actions, description, status progress and the tasks of the group.
import { TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { BarButton } from '../kit/BarButton.jsx';
import { Pill } from '../kit/Pill.jsx';

export function GroupCard({ group, tasks }) {
  const app = useApp(), { t, fill } = useText(), page = app.groupsPage, description = app.richText.sanitize(group.description);
  const action = (attribute, icon, label, onClick, extra) => <BarButton appearance="subtle" className={extra} {...{ [attribute]: group.id }} title={label} aria-label={`${label}: ${group.name}`} icon={<Icon name={icon} />} onClick={onClick} />;
  const current = () => (app.state.data.groups || []).find(item => item.id === group.id);
  const bulkEdit = () => {
    const bulk = current();
    if (bulk) app.bulkEdit.bulkDialog(bulk.taskIds.filter(id => app.state.data.tasks.some(task => task.id === id)), fill("Tasks of the group {0}, hidden ones included.", bulk.name));
  };
  const edit = () => { const found = current(); if (found) app.groupEditor.groupDialog(found); };
  const remove = () => { const found = current(); if (found) app.groupEditor.deleteGroup(found); };
  return (
    <article className="group-card" data-group={group.id} style={{ '--group': group.color }} tabIndex={-1}>
      <header className="group-card-head">
        <span className="group-swatch" aria-hidden="true"><Icon name="groups" /></span>
        <div className="group-title"><h2>{group.name}</h2><small>{page.facts(tasks)}</small></div>
        <div className="group-actions">
          {tasks.length > 0 && action('data-group-bulk', 'columns', t("Bulk edit the tasks of this group"), bulkEdit)}
          {action('data-group-edit', 'edit', t("Edit group"), edit)}
          {action('data-group-delete', 'close', t("Delete group"), remove, 'delete-option')}
        </div>
      </header>
      {Boolean(app.richText.plain(description)) && <div className="group-description" dangerouslySetInnerHTML={{ __html: description }} />}
      {app.hasColumn('status') && tasks.length > 0 && <GroupProgress tasks={tasks} />}
      {tasks.length
        ? <ul className="group-tasks">{tasks.map(task => <GroupTask key={task.id} task={task} />)}</ul>
        : <p className="muted group-empty">{t("No tasks in this group yet. Edit the group to add them.")}</p>}
    </article>
  );
}

function GroupProgress({ tasks }) {
  const app = useApp();
  const counts = [...app.state.data.settings.statuses, app.unassignedOption()].map(status => ({ status, count: tasks.filter(task => app.statusOf(task).id === status.id).length })).filter(entry => entry.count);
  const label = counts.map(({ status, count }) => `${status.name}: ${count}`).join(', ');
  return (
    <>
      <div className="group-progress" role="img" aria-label={label} title={label}>{counts.map(({ status, count }) => <span key={status.id} style={{ '--segment': status.color, flexGrow: count }} />)}</div>
      <div className="group-legend">{counts.map(({ status, count }) => <span key={status.id} className="group-legend-item"><Pill name={status.name} color={status.color} /><b>{count}</b></span>)}</div>
    </>
  );
}

function GroupTask({ task }) {
  const app = useApp(), { t } = useText(), status = app.statusOf(task), label = app.taskFilter.recordLabel(task);
  const description = app.hasColumn('description') ? app.richText.plain(task.description) : '';
  const open = () => {
    const current = app.state.data.tasks.find(item => item.id === task.id);
    if (current) app.taskDialog.taskDialog(current); else app.notifier.notify("This item no longer exists.", true);
  };
  return (
    <li className={classes('group-task', task.hidden && 'is-hidden')}>
      <button type="button" className="code-link" data-group-task={task.id} title={t("Edit task")} onClick={open}>{label}</button>
      <span className="group-task-desc" title={description}>
        {task.hidden && <span className="group-task-hidden" title={t("Hidden from the task list")}><Icon name="eye-off" /><span className="sr-only">{t("Hidden")}</span></span>}
        {description}
      </span>
      {app.hasColumn('releaseDate') && Boolean(task.releaseDate) && <span className="group-task-date" style={{ color: TaskOrder.dateColor(task.releaseDate) }}>{app.presenter.formatDate(task.releaseDate)}</span>}
      {app.hasColumn('status') && <Pill name={status.name} color={status.color} />}
    </li>
  );
}
