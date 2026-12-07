// Issue list state and the issue editor; IssuesPage draws the list.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { IssueMatcher } from '../shared.js';
import { IssueEditor } from './IssueEditor.jsx';

export class IssueList extends Component {
  filteredIssues(query = this.state.issueSearch, duplicates = this.app.taskFilter.duplicatesOf(), counts = this.app.taskDialog.linkedCounts()) {
    return this.state.data.issues.filter(issue => (!this.state.issueDuplicatesOnly || duplicates.issues.has(issue.id)) &&
      (!query || this.app.cells.searchableValues(issue, 'issues', counts).some(value => value.toLocaleLowerCase().includes(query.toLocaleLowerCase()))) &&
      this.app.columnFilterPanel.passesColumnFilters(issue, 'issues', counts));
  }
  // Typing redraws only the issues view, like the rows were written again under the search field.
  searchIssues(query) {
    this.state.issueSearch = query;
    this.app.view.refresh('issue-rows');
  }
  showDuplicatesOnly(only) {
    this.state.issueDuplicatesOnly = only;
    this.app.view.refresh('issue-rows');
  }
  // The incident of a duplicate becomes the search, among the duplicates only.
  showIssueDuplicates(incident) {
    this.state.issueSearch = incident;
    this.state.issueDuplicatesOnly = true;
    this.app.view.refresh('issue-rows');
  }
  removeIdentical() {
    this.app.modal.confirmDialog("Remove identical associations?", "Associations with the same portal code, incident and problem as another one are deleted, keeping the first of each group. Task incidents and problems do not change.", async () => {
      let removed = 0;
      await this.app.history.commit(next => {
        const ids = new Set(IssueMatcher.findDuplicates(next.tasks, next.issues).identical);
        removed = ids.size;
        next.issues = next.issues.filter(issue => !ids.has(issue.id));
      });
      this.app.shell.rerenderPreservingView(); this.app.notifier.notify(this.app.transfer.fillText("Identical associations removed: {0}.", removed));
    });
  }
  issueDialog(existing) {
    const issue = existing || { id: this.uid(), code: '', incident: '', problem: '' };
    this.app.modal.openModal(createElement(IssueEditor, { issue, existing: Boolean(existing) }));
  }
  // Stores the association of the editor (IssueEditor) once its required fields are filled in.
  async saveIssue(form, issue) {
    const fields = new FormData(form);
    const item = { ...issue, id: issue.id, code: (fields.get('code') || '').trim(), incident: (fields.get('incident') || '').trim(), problem: (fields.get('problem') || '').trim(), customFields: this.app.fieldEditors.readCustomEditors(form, 'issues') };
    await this.app.history.commit(next => {
      const index = next.issues.findIndex(i => i.id === item.id);
      if (index < 0) next.issues.push(item); else next.issues[index] = item;
    });
    this.$('#modal').close(); this.app.shell.rerenderPreservingView(); this.app.notifier.notify("Association saved. Tasks updated.");
  }
  deleteIssue(issue) {
    this.app.modal.confirmDialog("Delete this association?", "The associated incidents and problems will no longer appear on tasks unless other associations exist.", async () => {
      await this.app.history.commit(next => { next.issues = next.issues.filter(i => i.id !== issue.id); }); this.app.shell.rerenderPreservingView();
    });
  }
}
