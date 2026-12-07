// Row of the task table: selection, one cell per shown column and the row actions.
import { Fragment, memo, useMemo } from 'react';
import { TaskLinks, TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { DragHandle } from '../kit/DragHandle.jsx';
import { Pill } from '../kit/Pill.jsx';
import { PortalAnchor } from '../kit/PortalAnchor.jsx';
import { TagChips } from '../kit/TagChips.jsx';
import { CustomCell } from '../columns/CustomCell.jsx';
import { pinnedCell } from '../columns/PinnedColumns.js';

const NONE = [];
const none = <span className="muted">—</span>;
// Icon and Pill use no hooks: calling them directly keeps a thousand rows free of extra component instances.
const icon = name => Icon({ name });
const pill = (name, color, extra) => Pill({ name, color, extra });
// A list joined by line breaks, shown as a dash when it is empty like the joined text was.
const listed = items => items.length > 1 || Boolean(items[0]);
// TaskPresenter.highlightStyle writes declarations for a style attribute.
const declarations = text => Object.fromEntries(text.split(';').filter(Boolean).map(item => { const at = item.indexOf(':'); return [item.slice(0, at), item.slice(at + 1)]; }));

// Duplicate groups come from a new search every time: the same incidents and tasks draw the same row.
const sameGroups = (a, b) => a === b || (a.length === b.length && a.every((group, index) => group.key === b[index].key && group.incident === b[index].incident && group.taskIds.join() === b[index].taskIds.join()));
const sameRow = (a, b) => a.task === b.task && a.view === b.view && a.selected === b.selected && a.pending === b.pending && a.attachments === b.attachments && sameGroups(a.duplicates, b.duplicates);

// Cell of a built-in or custom column; row holds what the cells of a row share.
function taskCell(column, cell, row) {
  const { app, t, task, status, urgency, links, duplicates, edit } = row, props = { className: cell.className, style: cell.style };
  switch (column) {
    case 'sequence': return <td key={column} {...props} className={classes('sequence', cell.className)}>{task.sequence}</td>;
    case 'code': return <td key={column} {...props}><button className="code-link" data-edit-task={task.id} onClick={edit}>{task.code}</button><PortalAnchor url={TaskLinks.platformUrl(task, app.state.data.settings)} code={task.code} /></td>;
    case 'description': {
      const text = app.richText.plain(task.description);
      return <td key={column} {...props} className={classes('description-col', cell.className)}><button className="description-cell" data-edit-task={task.id} title={text} aria-label={text ? undefined : t("Edit task")} onClick={edit}>{text}</button></td>;
    }
    case 'urgency': return <td key={column} {...props}>{pill(urgency.name, urgency.color)}</td>;
    case 'status': return <td key={column} {...props}>{pill(status.name, status.color, 'status-pill')}</td>;
    case 'highlight': {
      const marks = app.presenter.taskHighlights(task);
      return <td key={column} {...props}>{marks.length ? marks.map((mark, index) => <Fragment key={mark.id}>{index ? ' ' : null}{pill(mark.name, mark.color, 'mark-pill')}</Fragment>) : none}</td>;
    }
    case 'tags': return (
      <td key={column} {...props} className={classes('tags-cell', cell.className)}>
        <button type="button" className="task-tags-button" data-task-tags={task.id} aria-haspopup="dialog" aria-expanded="false" aria-label={t("Edit tags")} title={t("Edit tags")} onClick={event => app.tagMenu.openTagMenu(event.currentTarget)}>
          {app.presenter.tagsOf(task).length ? <TagChips task={task} /> : <span className="muted">{`+ ${t('Tags')}`}</span>}{icon('chevron-down')}
        </button>
      </td>
    );
    case 'effort': return <td key={column} {...props} className={classes('effort-cell', cell.className)}>{app.presenter.effort(task.effortHours)}</td>;
    case 'incident': {
      const groups = new Map(duplicates.map(group => [group.key, group]));
      return (
        <td key={column} {...props} className={classes('references', cell.className)}>
          {listed(links.incidents) ? links.incidents.map((incident, index) => {
            const group = groups.get(incident.trim().toUpperCase());
            return (
              <Fragment key={index}>
                {index ? <br /> : null}
                {group ? <button type="button" className="dup-ref" data-dup-incident={group.incident} title={`${app.taskFilter.taskDuplicateLines(task.id, [group])[0]}\n${t("Click to see only the tasks involved.")}`} onClick={() => app.taskRows.showTaskDuplicates(group.incident)}>{icon('copy')}{incident}</button> : incident}
              </Fragment>
            );
          }) : none}
        </td>
      );
    }
    case 'problem': return <td key={column} {...props} className={classes('references', cell.className)}>{listed(links.problems) ? links.problems.map((problem, index) => <Fragment key={index}>{index ? <br /> : null}{problem}</Fragment>) : none}</td>;
    case 'releaseDate': return <td key={column} {...props}><span className="date-pill" style={{ '--date': task.releaseDate ? TaskOrder.dateColor(task.releaseDate) : '#929bb2' }}>{icon('calendar')}{app.presenter.formatDate(task.releaseDate)}</span></td>;
    case 'notes': {
      const text = app.richText.plain(task.notes);
      return <td key={column} {...props} className={classes('notes-col', cell.className)}><button className="description-cell notes-cell" data-edit-task={task.id} title={text || t("Add notes")} aria-label={text ? undefined : t("Add notes")} onClick={edit}>{text}</button></td>;
    }
    default: {
      const field = app.columns.columnDef(column)?.field;
      return field ? <CustomCell key={column} record={task} field={field} cell={cell} /> : <td key={column} {...props} />;
    }
  }
}

// pending holds the highlight ids clicked but not saved yet; the row shows them already. TaskTable sets the checkbox state.
export const TaskRow = memo(function TaskRow({ task, view, issues, duplicates = NONE, selected, pending, attachments }) {
  const app = useApp(), { t, fill } = useText();
  const status = app.statusOf(task), urgency = app.urgencyOf(task), links = app.matchIssues(task, issues);
  const marks = pending ? app.presenter.highlightsOf().filter(highlight => pending.includes(highlight.id)) : app.presenter.taskHighlights(task), mark = marks[0];
  const markLabel = mark ? fill("Highlight: {0}", marks.map(item => item.name).join(', ')) : t("Highlight row");
  const duplicateLabel = duplicates.length ? [t("Possible duplicate"), ...app.taskFilter.taskDuplicateLines(task.id, duplicates)].join('\n') : '';
  const label = app.taskFilter.recordLabel(task), selectLabel = fill("Select {0}", label), attachmentLabel = fill("Manage attachments ({0})", attachments);
  const className = [status.highlight && 'highlighted', mark && 'marked', task.hidden && 'hidden-row', duplicates.length && 'duplicate-row', selected && 'selected'].filter(Boolean).join(' ');
  const edit = () => app.taskDialog.taskDialog(app.state.data.tasks.find(item => item.id === task.id));
  const row = { app, t, task, status, urgency, links, duplicates, edit }, rangeHint = t("Shift + click to select a range.");
  // React writes the type and name of an input at every update: the same element skips them while the label stays.
  const selectBox = useMemo(() => <label className="select-hit" title={`${selectLabel}\n${rangeHint}`}><input type="checkbox" data-select-task={task.id} aria-label={selectLabel} /></label>, [task.id, selectLabel, rangeHint]);
  return (
    <tr data-task-row={task.id} title={t("Double-click the row to edit.")} className={className} style={{ '--row-color': status.color, ...declarations(app.presenter.highlightStyle(marks, status)) }}>
      <td {...pinnedCell(view.pins, 0, 'select-cell')}>
        {view.reorderable && <DragHandle name={label} />}
        {selectBox}
      </td>
      {view.columns.map((column, index) => taskCell(column, pinnedCell(view.pins, index + 1), row))}
      <td className="row-actions">
        {duplicates.length > 0 && (
          <button type="button" className="icon-button dup-flag" data-dup-incident={duplicates[0].incident} title={`${duplicateLabel}\n${t("Click to see only the tasks involved.")}`} aria-label={duplicateLabel.replaceAll('\n', '. ')} onClick={() => app.taskRows.showTaskDuplicates(duplicates[0].incident)}>
            {icon('copy')}
          </button>
        )}
        <button type="button" className="icon-button attachment-button" data-task-attachments={task.id} title={attachmentLabel} aria-label={attachmentLabel}
          onClick={event => { event.preventDefault(); event.stopPropagation(); app.attachments.open(app.state.data.tasks.find(item => item.id === task.id)); }}>
          {icon('paperclip')}<span className="attachment-count">{attachments}</span>
        </button>
        {view.marking && (
          <button type="button" className={classes('icon-button mark-button', mark && 'is-marked')} data-mark-task={task.id} title={markLabel} aria-label={markLabel} aria-haspopup="menu" aria-expanded="false" onClick={event => app.rowMarks.openMarkMenu(event.currentTarget)}>
            <i className="mark-dot" />
          </button>
        )}
        <button type="button" className="icon-button" data-toggle-task={task.id} title={t(task.hidden ? "Show task" : "Hide task")} onClick={app.notifier.action(() => app.taskRows.toggleHidden(task.id))}>{icon(task.hidden ? 'eye' : 'eye-off')}</button>
        <button type="button" className="icon-button" data-edit-task={task.id} title={t("Edit task")} onClick={edit}>{icon('more')}</button>
      </td>
    </tr>
  );
}, sameRow);
