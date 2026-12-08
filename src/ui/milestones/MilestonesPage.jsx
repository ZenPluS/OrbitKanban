// Release timeline: one column per release date, the backlog last, and the next release brought into view.
import { useLayoutEffect } from 'react';
import { Common, TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { BarButton } from '../kit/BarButton.jsx';
import { PageHeading } from '../kit/PageHeading.jsx';
import { ViewChip } from '../kit/ViewChip.jsx';
import { ExcelButton } from '../kit/ExcelButton.jsx';
import { MissingColumn } from '../layout/MissingColumn.jsx';
import { TaskCard } from './TaskCard.jsx';

export function MilestonesPage() {
  const app = useApp();
  if (!app.hasColumn('releaseDate')) return <MissingColumn type="milestones" column="releaseDate" />;
  return <Timeline />;
}

function Timeline() {
  const app = useApp(), { t, ui, fill } = useText(), { presenter } = app;
  const tasks = app.sections.boardTasks(), dates = [...new Set(tasks.map(task => task.releaseDate).filter(Boolean))].sort();
  const today = Common.today(), nextDate = TaskOrder.nextReleaseDate(tasks, today), nextLabel = t(nextDate === today ? "Today's release" : "Next release");
  if (tasks.some(task => !task.releaseDate)) dates.push('');
  // Every redraw recalculates the day and brings the next release into view, like the first opening.
  useLayoutEffect(() => {
    app.state.milestoneDay = today;
    app.milestones.revealNextMilestone();
  });
  const bulkEdit = date => app.bulkEdit.bulkDialog(tasks.filter(task => task.releaseDate === date).map(task => task.id), date ? fill("Tasks of the {0} release, hidden ones included.", presenter.formatDate(date)) : t("Unscheduled tasks, hidden ones included."));
  const bulkLabel = t("Bulk edit the tasks of this milestone");
  return (
    <>
      <PageHeading title={app.sections.title('milestones')} subtitle="Every release is a milestone. Dates and tasks stay automatically aligned.">
        <ViewChip />
        <span className="view-label">{ui`${dates.filter(Boolean).length} milestones · ${tasks.length} tasks`}</span>
        {nextDate
          ? <BarButton className="next-release-link" id="next-release-button" aria-controls="next-release-milestone" title={t("Go to next release")} onClick={app.milestones.revealNextMilestone}>{`${nextLabel} · ${presenter.formatDate(nextDate)}`}</BarButton>
          : <span className="view-label next-release-empty">{t("No upcoming release")}</span>}
        <ExcelButton />
      </PageHeading>
      <div className="milestone-shell"><div className="milestone-scroll"><div className="milestone-track">
        {dates.length ? dates.map((date, index) => {
          const group = tasks.filter(task => task.releaseDate === date), isNext = Boolean(nextDate && date === nextDate);
          const effort = app.hasColumn('effort') ? ` · ${presenter.effort(group.reduce((sum, task) => sum + task.effortHours, 0))}` : '';
          return (
            <section key={date} className={classes('milestone-column', isNext && 'is-next-release')} data-release-date={date} id={isNext ? 'next-release-milestone' : undefined} aria-current={isNext ? 'step' : undefined} style={{ '--milestone': date ? TaskOrder.dateColor(date) : '#929bb2' }}>
              <div className="timeline-label">
                <span>{date ? ui`MILESTONE ${String(index + 1).padStart(2, '0')}` : 'BACKLOG'}</span>
                {isNext && <span className="next-release-badge">{nextLabel}</span>}
              </div>
              <div className="timeline-line"><span><Icon name="diamond" /></span></div>
              <div className="milestone-heading">
                <h2>{presenter.formatDate(date)}</h2>
                <span>{ui`${group.length} tasks${effort}`}</span>
                <button type="button" className="icon-button milestone-bulk" data-bulk-release={date} title={bulkLabel} aria-label={bulkLabel} onClick={() => bulkEdit(date)}><Icon name="edit" /></button>
              </div>
              <div className="milestone-cards">{app.taskList.sortedRows(group).map(task => <TaskCard key={task.id} task={task} />)}</div>
            </section>
          );
        }) : <div className="empty">{t("Add tasks and release dates to build your roadmap.")}</div>}
      </div></div></div>
      <div className="hint"><span><Icon name="arrows-h" /></span>{t(" Scroll horizontally to explore releases and vertically to see all tasks. The same date has the same color in every view.")}</div>
    </>
  );
}
