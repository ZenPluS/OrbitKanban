// Views drawn by React, by page ID (NavigationSections.VIEW_IDS); the others are still written as markup by their controllers.
import { TasksPage } from '../tasks/TasksPage.jsx';
import { IssuesPage } from '../issues/IssuesPage.jsx';
import { MilestonesPage } from '../milestones/MilestonesPage.jsx';
import { KanbanPage } from '../kanban/KanbanPage.jsx';

export const CONTENT_VIEWS = {
  0: TasksPage,
  1: IssuesPage,
  2: MilestonesPage,
  3: KanbanPage
};
