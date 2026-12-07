// Editor of the group activities: name, color, description and member tasks, plus saving the groups chosen in the task editor.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { TaskGroups } from '../shared.js';
import { GroupForm } from './GroupForm.jsx';

export class GroupEditor extends Component {
  groupDialog(existing) {
    const groups = this.state.data.groups || [];
    if (!existing && groups.length >= TaskGroups.LIMIT) { this.app.notifier.notify(this.app.transfer.fillText("You can have up to {0} groups.", TaskGroups.LIMIT), true); return; }
    const group = existing ? structuredClone(existing) : { id: this.uid(), name: '', color: TaskGroups.nextColor(groups), description: '', taskIds: [] };
    this.app.modal.openModal(createElement(GroupForm, { group, existing }));
    this.$('#group-form').elements.name.focus();
  }
  async saveGroup(form, id) {
    const name = form.elements.name.value.trim();
    if (!name) throw new Error(this.t("Enter a group name."));
    const item = { id, name, color: form.querySelector('#group-color').value, description: this.app.richText.sanitize(form.querySelector('#group-description-editor').innerHTML), taskIds: new FormData(form).getAll('taskIds') };
    if (!this.app.richText.plain(item.description)) item.description = '';
    await this.app.history.commit(next => {
      next.groups ??= [];
      if (TaskGroups.nameTaken(item.name, next.groups, item.id)) throw new Error(this.t("Group names must be unique."));
      const index = next.groups.findIndex(entry => entry.id === item.id);
      if (index >= 0) next.groups[index] = item;
      else if (next.groups.length >= TaskGroups.LIMIT) throw new Error(this.app.transfer.fillText("You can have up to {0} groups.", TaskGroups.LIMIT));
      else next.groups.push(item);
    });
    this.$('#modal').close(); this.app.shell.rerenderPreservingView(); this.app.notifier.notify("Group saved.");
  }
  deleteGroup(group) {
    this.app.modal.confirmDialog("Delete this group?", this.app.transfer.fillText("The group {0} will be deleted. Its tasks stay unchanged.", group.name), async () => {
      await this.app.history.commit(next => { next.groups = (next.groups || []).filter(entry => entry.id !== group.id); });
      this.app.shell.rerenderPreservingView(); this.app.notifier.notify("Group deleted.");
    });
  }
  // Applies the groups chosen in the task editor to the data being saved.
  applyTaskGroups(next, taskId, form) {
    if (!form.querySelector('[data-task-groups-picker]')) return;
    const chosen = new Set(new FormData(form).getAll('groupIds'));
    for (const group of next.groups || []) {
      const member = group.taskIds.includes(taskId);
      if (chosen.has(group.id) && !member) group.taskIds.push(taskId);
      if (!chosen.has(group.id) && member) group.taskIds = group.taskIds.filter(id => id !== taskId);
    }
  }
}
