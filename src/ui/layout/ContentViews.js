// Views drawn by React in #content, by page ID (NavigationSections.VIEW_IDS).
import { TasksPage } from '../tasks/TasksPage.jsx';
import { IssuesPage } from '../issues/IssuesPage.jsx';
import { MilestonesPage } from '../milestones/MilestonesPage.jsx';
import { KanbanPage } from '../kanban/KanbanPage.jsx';
import { SettingsPage } from '../settings/SettingsPage.jsx';
import { ViewsCatalog } from '../tasks/ViewsCatalog.jsx';
import { GroupActivities } from '../groups/GroupActivities.jsx';
import { TodoBoard } from '../todos/TodoBoard.jsx';
import { GuidePage } from '../guide/GuidePage.jsx';

export const CONTENT_VIEWS = {
  0: TasksPage,
  1: IssuesPage,
  2: MilestonesPage,
  3: KanbanPage,
  4: SettingsPage,
  5: GuidePage,
  6: ViewsCatalog,
  7: GroupActivities,
  8: TodoBoard
};
