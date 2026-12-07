// Read-only kanban board: one column per status, in the configured order.
import { TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { PageHeading } from '../kit/PageHeading.jsx';
import { ViewChip } from '../kit/ViewChip.jsx';
import { ExcelButton } from '../kit/ExcelButton.jsx';
import { MissingColumn } from '../layout/MissingColumn.jsx';
import { TaskCard } from '../milestones/TaskCard.jsx';

export function KanbanPage() {
  const app = useApp(), { t } = useText();
  if (!app.hasColumn('status')) return <MissingColumn type="kanban" column="status" />;
  const tasks = app.sections.boardTasks();
  return (
    <>
      <PageHeading title={app.sections.title('kanban')} subtitle="A read-only view, always aligned with your tasks. One space for every status.">
        <ViewChip />
        <span className="readonly-badge"><Icon name="lock" />{t("Read only")}</span>
        <ExcelButton />
      </PageHeading>
      <div className="kanban-scroll">
        <div className="kanban-board">
          {app.workflowStatuses().map(status => {
            const items = TaskOrder.sortTasks(tasks.filter(task => task.statusId === status.id));
            return (
              <section key={status.id} className="kanban-column" style={{ '--column': status.color }}>
                <div className="kanban-heading"><span><i />{status.name}</span><b>{items.length}</b></div>
                <div className="kanban-cards">
                  {items.length ? items.map(task => <TaskCard key={task.id} task={task} readOnly />) : <div className="kanban-empty">{t("Room for upcoming tasks")}</div>}
                </div>
              </section>
            );
          })}
        </div>
      </div>
      <div className="hint"><span><Icon name="lock" /></span>{t(" To change a status, use the task list. Configure column order in settings.")}</div>
    </>
  );
}
