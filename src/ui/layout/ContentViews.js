// Views drawn by React, by page ID (NavigationSections.VIEW_IDS); the others are still written as markup by their controllers.
import { MilestonesPage } from '../milestones/MilestonesPage.jsx';
import { KanbanPage } from '../kanban/KanbanPage.jsx';
import { SettingsPage } from '../settings/SettingsPage.jsx';
import { ViewsCatalog } from '../tasks/ViewsCatalog.jsx';
import { GroupActivities } from '../groups/GroupActivities.jsx';
import { TodoBoard } from '../todos/TodoBoard.jsx';
import { GuidePage } from '../guide/GuidePage.jsx';

export const CONTENT_VIEWS = {
  2: MilestonesPage,
  3: KanbanPage,
  4: SettingsPage,
  5: GuidePage,
  6: ViewsCatalog,
  7: GroupActivities,
  8: TodoBoard
};
