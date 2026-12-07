// Group activities: search, task lookup and summary of every group, drawn by GroupActivities.
import { Component } from '../core/Component.js';

export class GroupsPage extends Component {
  query = '';
  // Tasks of each group in list order; one lookup table serves a whole render.
  tasksOf() {
    const byId = new Map(this.state.data.tasks.map(task => [task.id, task])), cache = new Map();
    return group => {
      if (!cache.has(group)) cache.set(group, this.app.taskList.sortedRows(group.taskIds.map(id => byId.get(id)).filter(Boolean)));
      return cache.get(group);
    };
  }
  matches(group, tasks, words) {
    if (!words.length) return true;
    const text = [group.name, this.app.richText.plain(group.description), ...tasks.flatMap(task => [this.app.taskFilter.recordLabel(task), this.app.richText.plain(task.description)])].join(' ').toLocaleLowerCase();
    return words.every(word => text.includes(word));
  }
  facts(tasks) {
    const facts = [this.plural(tasks.length, 'tasks')];
    if (this.hasColumn('effort') && tasks.length) facts.push(this.app.presenter.effort(tasks.reduce((sum, task) => sum + task.effortHours, 0)));
    const dates = this.hasColumn('releaseDate') ? tasks.map(task => task.releaseDate).filter(Boolean).sort() : [];
    if (dates.length) facts.push(dates[0] === dates[dates.length - 1] ? this.app.presenter.formatDate(dates[0]) : `${this.app.presenter.formatDate(dates[0])} – ${this.app.presenter.formatDate(dates[dates.length - 1])}`);
    return facts.join(' · ');
  }
  renderGroups() {
    this.app.view.refresh('groups');
  }
  // Brings a group into view, for example after choosing it in the global search.
  focusGroup(id) {
    if (!(this.state.data.groups || []).some(group => group.id === id)) return;
    if (!this.$(`[data-group="${CSS.escape(id)}"]`)) { this.query = ''; this.renderGroups(); }
    const card = this.$(`[data-group="${CSS.escape(id)}"]`);
    if (!card) return;
    card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    card.classList.add('is-focused');
    card.focus({ preventScroll: true });
    setTimeout(() => card.classList.remove('is-focused'), 1600);
  }
}
