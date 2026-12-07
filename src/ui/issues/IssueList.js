// Issue list state and the issue editor; IssuesPage draws the list.
import { Component } from '../core/Component.js';
import { IssueMatcher } from '../shared.js';

export class IssueList extends Component {
  filteredIssues(query = this.state.issueSearch, duplicates = this.app.taskFilter.duplicatesOf(), counts = this.app.taskDialog.linkedCounts()) {
    return this.state.data.issues.filter(issue => (!this.state.issueDuplicatesOnly || duplicates.issues.has(issue.id)) &&
      (!query || this.app.cells.searchableValues(issue, 'issues', counts).some(value => value.toLocaleLowerCase().includes(query.toLocaleLowerCase()))) &&
      this.app.columnFilterPanel.passesColumnFilters(issue, 'issues', counts));
  }
  renderIssues() {
    this.app.view.update();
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
    this.app.modal.openModal(this.ui`<form id="issue-form"><div class="modal-heading"><h2>${this.t(existing ? "Edit association" : "New association")}</h2><button class="icon-button" type="button" data-close aria-label="Close">${this.ico('close')}</button></div><div class="form-grid">
    <label class="field full">Portal code<input name="code" value="${this.esc(issue.code)}" list="task-codes"><datalist id="task-codes">${[...new Set(this.state.data.tasks.map(t => t.code).filter(Boolean))].map(code => `<option value="${this.esc(code)}">`).join('')}</datalist></label>
    <label class="field">Incident<input name="incident" value="${this.esc(issue.incident)}" placeholder="INC-00001"></label><label class="field">Problem<input name="problem" value="${this.esc(issue.problem)}" placeholder="PRB-00001"></label>
    <p class="duplicate-warning full" id="issue-duplicate" hidden></p>
    ${this.app.fieldEditors.customEditors('issues', issue)}
    </div><div class="modal-actions">${existing ? this.ui`<button type="button" class="button danger" id="delete-issue">Delete</button>` : ''}<span class="spacer"></span><button type="button" class="button" data-close>Cancel</button><button class="button primary" type="submit">Save association</button></div></form>`);
    const form = this.$('#issue-form');
    this.app.csvImport.pruneColumnEditors(form, 'issues');
    this.app.taskForm.tagFormFields(form, 'issues');
    this.app.taskForm.markRequiredFields(form, 'issues');
    // Warns while typing when the incident is already in another association; saving stays possible.
    const updateDuplicate = () => {
      const draft = { id: issue.id, code: form.elements.code?.value || '', incident: form.elements.incident?.value || '', problem: form.elements.problem?.value || '' };
      const issues = [...this.state.data.issues.filter(i => i.id !== issue.id), draft], result = IssueMatcher.findDuplicates(this.state.data.tasks, issues), group = result.issues.get(issue.id);
      this.$('#issue-duplicate').hidden = !group;
      this.$('#issue-duplicate').innerHTML = group ? `<strong>${this.ico('copy')}${this.esc(this.t(result.identical.includes(issue.id) ? "An identical association already exists" : "Incident already present"))}</strong><span>${this.esc(this.app.taskFilter.issueDuplicateLine(issue.id, group, issues))}</span><span>${this.esc(this.t("You can still save: the association will be flagged as a duplicate."))}</span>` : '';
    };
    for (const name of ['code', 'incident', 'problem']) form.elements[name]?.addEventListener('input', updateDuplicate);
    updateDuplicate(); this.app.fieldEditors.wireEditors(); this.app.cells.wirePlatformPreviews(form, 'issues');
    this.$('#issue-form').onsubmit = this.app.notifier.action(async e => {
      e.preventDefault();
      this.app.taskForm.checkRequiredFields(form, 'issues');
      const fields = new FormData(e.target);
      const item = { ...issue, id: issue.id, code: (fields.get('code') || '').trim(), incident: (fields.get('incident') || '').trim(), problem: (fields.get('problem') || '').trim(), customFields: this.app.fieldEditors.readCustomEditors(form, 'issues') };
      await this.app.history.commit(next => {
        const index = next.issues.findIndex(i => i.id === item.id);
        if (index < 0) next.issues.push(item); else next.issues[index] = item;
      });
      this.$('#modal').close(); this.app.shell.rerenderPreservingView(); this.app.notifier.notify("Association saved. Tasks updated.");
    });
    if (existing) this.$('#delete-issue').onclick = () => this.app.modal.confirmDialog("Delete this association?", "The associated incidents and problems will no longer appear on tasks unless other associations exist.", async () => {
      await this.app.history.commit(next => { next.issues = next.issues.filter(i => i.id !== issue.id); }); this.app.shell.rerenderPreservingView();
    });
  }
}
