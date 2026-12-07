// Search across tasks and issues.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { IssueMatcher } from '../shared.js';
import { SearchDialog } from './SearchDialog.jsx';

export class GlobalSearch extends Component {
  constructor(app) {
    super(app);
    this.openGlobalSearch = this.openGlobalSearch.bind(this);
  }
  globalSearchResults(query) {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return [];
    const results = [], issues = IssueMatcher.indexIssues(this.state.data.issues);
    for (const group of this.state.data.groups || []) {
      const description = this.app.richText.plain(group.description);
      if (![group.name, description].some(value => value.toLocaleLowerCase().includes(needle))) continue;
      results.push({ kind: 'group', id: group.id, title: group.name, detail: this.plural(group.taskIds.length, 'tasks'), subtitle: description });
      if (results.length === 8) break;
    }
    for (const task of this.state.data.tasks) {
      const links = this.matchIssues(task, issues), status = this.state.data.settings.statuses.find(item => item.id === task.statusId)?.name || '';
      const fields = this.app.cells.searchableValues(task, 'tasks', issues);
      if (!fields.some(value => String(value || '').toLocaleLowerCase().includes(needle))) continue;
      const detail = [this.hasColumn('releaseDate') && (task.releaseDate ? this.app.presenter.formatDate(task.releaseDate) : this.t("Unscheduled")), this.hasColumn('status') && status, links.incidents.length && `INC ${links.incidents.join(', ')}`, links.problems.length && `PRB ${links.problems.join(', ')}`, task.hidden && this.t("Hidden")].filter(Boolean).join(' · ');
      results.push({ kind: 'task', id: task.id, title: this.app.taskFilter.recordLabel(task), detail, subtitle: this.hasColumn('description') ? this.app.richText.plain(task.description) : '' });
      if (results.length === 40) return results;
    }
    for (const issue of this.state.data.issues) {
      if (!this.app.cells.searchableValues(issue, 'issues', this.app.taskDialog.linkedCounts()).some(value => value.toLocaleLowerCase().includes(needle))) continue;
      results.push({ kind: 'issue', id: issue.id, title: this.app.taskFilter.recordLabel(issue, 'issues'), detail: [issue.incident && `INC ${issue.incident}`, issue.problem && `PRB ${issue.problem}`].filter(Boolean).join(' · '), subtitle: '' });
      if (results.length === 40) return results;
    }
    return results;
  }
  openGlobalSearch(initial = '') {
    this.app.modal.openModal(createElement(SearchDialog, { initial }));
    this.$('#global-search-input').focus();
  }
  async openResult(kind, id) {
    const item = { task: this.state.data.tasks, issue: this.state.data.issues, group: this.state.data.groups || [] }[kind]?.find(entry => entry.id === id);
    if (!item) { this.app.notifier.notify("This item no longer exists.", true); return; }
    this.$('#modal').close();
    await this.app.sections.openType({ task: 'tasks', issue: 'issues', group: 'groups' }[kind]);
    if (kind === 'task') this.app.taskDialog.taskDialog(item);
    else if (kind === 'group') this.app.groupsPage.focusGroup(item.id);
    else this.app.issues.issueDialog(item);
  }
}
