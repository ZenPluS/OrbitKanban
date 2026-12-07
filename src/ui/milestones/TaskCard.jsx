// Card of a task in milestones and kanban; in kanban it is read-only and does not open the task.
import { TaskLinks, TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { Pill } from '../kit/Pill.jsx';
import { PortalAnchor } from '../kit/PortalAnchor.jsx';

export function TaskCard({ task, readOnly = false }) {
  const app = useApp(), { t } = useText(), has = id => app.hasColumn(id);
  const status = app.statusOf(task), urgency = app.urgencyOf(task), marks = app.presenter.taskHighlights(task), mark = marks[0], label = app.taskFilter.recordLabel(task);
  const description = has('description') && app.richText.plain(task.description);
  const open = () => app.taskDialog.taskDialog(app.state.data.tasks.find(item => item.id === task.id));
  return (
    <article className={classes('task-card', task.hidden && 'is-hidden', mark && 'is-marked')} style={{ '--card-color': status.color, '--mark': mark?.color }}>
      <div className="card-top">
        {readOnly ? <strong className="code-label">{label}</strong> : <button className="code-link" data-card={task.id} onClick={open}>{label}</button>}
        <PortalAnchor url={TaskLinks.platformUrl(task, app.state.data.settings)} code={label} className="external-link card-portal-link" />
        <span className="card-sequence">
          {task.hidden && <span className="hidden-badge" title={t("Hidden from the task list")}><Icon name="eye-off" />{t("Hidden in list")}</span>}
          {has('sequence') && `#${task.sequence}`}
        </span>
      </div>
      {description && <div className="card-title">{description}</div>}
      <div className="card-meta">
        {has('urgency') && <Pill name={urgency.name} color={urgency.color} />}
        {has('effort') && <span>{app.presenter.effort(task.effortHours)}</span>}
        {marks.map(item => <span key={item.id} className="mark-chip" style={{ '--mark': item.color }} title={t("Highlight")}>{item.name}</span>)}
      </div>
      <div className="card-bottom">
        {has('releaseDate') && <span style={{ color: task.releaseDate ? TaskOrder.dateColor(task.releaseDate) : 'inherit' }}><Icon name="calendar" />{app.presenter.formatDate(task.releaseDate)}</span>}
        {!readOnly && has('status') && <Pill name={status.name} color={status.color} />}
      </div>
    </article>
  );
}
