// Task list: the main view, with search and filters, the highlighter and the sortable, selectable table.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { PageHeading } from '../kit/PageHeading.jsx';
import { CsvButton } from '../kit/CsvButton.jsx';
import { ExcelButton } from '../kit/ExcelButton.jsx';
import { ColumnFilterBar } from '../columns/ColumnFilterBar.jsx';
import { HighlighterBar } from './HighlighterBar.jsx';
import { TaskTable } from './TaskTable.jsx';
import { TaskToolbar } from './TaskToolbar.jsx';

export function TasksPage() {
  const app = useApp(), { t } = useText();
  app.taskList.normalize();
  const columns = app.columns.shownColumns();
  // A new object at every full redraw: rows drawn from it are drawn again, while region redraws reuse unchanged rows.
  const view = { columns, pins: app.pinnedColumns.pinnedIndexes('tasks', columns), reorderable: app.hasColumn('sequence'), marking: app.hasColumn('highlight') };
  return (
    <>
      <PageHeading title={app.sections.title('tasks')} subtitle="All tasks, one direction. Plan your work and focus on upcoming releases.">
        <CsvButton kind="tasks" />
        <ExcelButton />
        <BarButton appearance="primary" id="new-task" icon={<Icon name="plus" />} onClick={() => app.taskDialog.taskDialog()}>{t("New task")}</BarButton>
      </PageHeading>
      <section className="panel">
        <TaskToolbar />
        <HighlighterBar />
        <ColumnFilterBar kind="tasks" />
        <TaskTable view={view} />
      </section>
      <div className="hint"><span><Icon name="sparkle" /></span>{t(" One archive, four perspectives. Issues, milestones and kanban update automatically.")}</div>
    </>
  );
}
