// Task list view: sorting, and the state checks made before TasksPage draws it.
import { Component } from '../core/Component.js';
import { ColumnLayout, ColumnSchema, TaskOrder } from '../shared.js';

export class TaskList extends Component {
  sortedRows(tasks) {
    const highlights = this.app.presenter.highlightsOf();
    const fields = ColumnSchema.fieldsOf(this.state.data.settings, 'tasks');
    const choices = new Map(fields.filter(field => field.type === 'select').map(field => [field.id, new Map(ColumnSchema.choices(field).map((option, index) => [option.id, index]))]));
    const statusRanks = new Map(this.state.data.settings.statuses.map((option, index) => [option.id, index]));
    const urgencyRanks = new Map(this.state.data.settings.urgencies.map((option, index) => [option.id, index]));
    const ranked = tasks.map(t => {
      const selected = this.app.presenter.taskHighlights(t);
      const highlightRank = highlights.findIndex(h => selected.some(item => item.id === h.id));
      return { ...t,
        ...Object.fromEntries(fields.map(field => [field.id, field.type === 'select' ? (t.customFields?.[field.id] ? choices.get(field.id).get(t.customFields[field.id]) ?? -1 : '') : t.customFields?.[field.id] ?? ''])),
        urgencyRank: urgencyRanks.get(t.urgencyId) ?? -1,
        statusRank: statusRanks.get(t.statusId) ?? -1,
        highlightRank: highlightRank < 0 ? '' : highlightRank
      };
    });
    const keys = { urgencyId: 'urgencyRank', statusId: 'statusRank', highlightId: 'highlightRank' };
    return TaskOrder.sortTasks(ranked, this.state.sort.map(s => ({ ...s, key: keys[s.key] || s.key })));
  }
  // Drops filters, highlighters and sort keys that no longer exist, like every redraw of the list did.
  normalize() {
    const highlights = this.app.presenter.highlightsOf(), columns = this.app.columns.shownColumns(), savedViews = this.state.data.settings.savedViews || [];
    if (this.state.activeSavedViewId && !savedViews.some(saved => saved.id === this.state.activeSavedViewId) && !this.app.savedViews.releaseViewIds().includes(this.state.activeSavedViewId)) this.state.activeSavedViewId = '';
    if (this.state.duplicatesOnly && !this.app.taskFilter.duplicatesOf().tasks.size) this.state.duplicatesOnly = false;
    if (this.state.highlightFilter && !['__any', '__none'].includes(this.state.highlightFilter) && !highlights.some(h => h.id === this.state.highlightFilter)) this.state.highlightFilter = '';
    if (this.state.highlighter && this.state.highlighter !== 'erase' && !highlights.some(h => h.id === this.state.highlighter)) this.state.highlighter = '';
    if (this.state.highlighter === 'erase' && !highlights.length) this.state.highlighter = '';
    const sortable = [...columns.map(id => this.app.columns.columnDef(id).sort).filter(Boolean), ...(this.hasColumn('sequence') ? ['sequence'] : [])];
    this.state.sort = this.state.sort.filter(s => sortable.includes(s.key));
    if (!this.state.sort.length) this.state.sort = ColumnLayout.defaultSort(this.state.data.settings);
  }
  // A click sorts by the column, again reverses it; with Shift the column is added after the current keys.
  sortBy(key, append) {
    const old = this.state.sort.find(s => s.key === key);
    const entry = { key, direction: old?.direction === 'asc' ? 'desc' : 'asc' };
    this.state.sort = append ? [...this.state.sort.filter(s => s.key !== key), entry] : [entry];
    this.app.savedViews.clearActiveSavedView();
    this.app.taskRows.drawTaskRows();
  }
  resetSort() {
    this.state.sort = [{ key: 'releaseDate', direction: 'asc' }];
    this.app.savedViews.clearActiveSavedView();
    this.app.taskRows.drawTaskRows();
  }
  renderTasks() {
    this.app.view.update();
  }
}
