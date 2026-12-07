// Task table rows: redraws, duplicates, ordering and row selection; TaskTable draws them.
import { Component } from '../core/Component.js';
import { TaskOrder } from '../shared.js';

export class TaskRows extends Component {
  // Filters and sorts the rows again without redrawing the rest of the page.
  drawTaskRows() {
    this.app.view.refresh('task-rows');
  }
  // Order of the shown rows changed with the grip: the sequence follows it and the list is sorted by it.
  async moveTask(ids, from, to) {
    try {
      await this.app.history.commit(next => TaskOrder.reorderTaskSequences(next.tasks, ids, from, to));
      this.state.sort = [{ key: 'sequence', direction: 'asc' }];
      this.app.savedViews.clearActiveSavedView();
      this.app.notifier.notify("Order saved. Sequence updated.");
    } finally { this.app.shell.rerenderPreservingView(); }
    document.querySelector(`[data-task-row="${CSS.escape(ids[from])}"] [data-drag-handle]`)?.focus({ preventScroll: true });
  }
  async toggleHidden(id) {
    const hidden = !this.state.data.tasks.find(t => t.id === id).hidden;
    await this.app.history.commit(next => { const task = next.tasks.find(t => t.id === id); if (task) task.hidden = hidden; });
    this.app.shell.rerenderPreservingView();
  }
  // Lists every task sharing the incident, hidden ones included, so duplicates can be compared side by side.
  showTaskDuplicates(incident) {
    this.state.search = incident;
    this.state.duplicatesOnly = true;
    this.app.taskList.renderTasks();
    this.app.notifier.notify(this.app.transfer.fillText("Tasks sharing incident {0}.", incident));
  }
  // Selection for bulk edit and export. Shift+click extends from the last ticked row over the rows as currently shown.
  selectTaskRows(box, extend) {
    const boxes = [...document.querySelectorAll('#task-rows input[data-select-task]')];
    const from = boxes.findIndex(input => input.dataset.selectTask === this.state.selectionAnchor), to = boxes.indexOf(box);
    const range = extend && from >= 0 && to >= 0 ? boxes.slice(Math.min(from, to), Math.max(from, to) + 1) : [box];
    for (const input of range) {
      if (box.checked) this.state.selectedTasks.add(input.dataset.selectTask); else this.state.selectedTasks.delete(input.dataset.selectTask);
    }
    this.state.selectionAnchor = box.dataset.selectTask;
    this.drawSelection();
  }
  selectAll(ids, selected) {
    for (const id of ids) {
      if (selected) this.state.selectedTasks.add(id); else this.state.selectedTasks.delete(id);
    }
    this.state.selectionAnchor = '';
    this.drawSelection();
  }
  clearSelection() {
    this.state.selectedTasks.clear();
    this.state.selectionAnchor = '';
    this.drawSelection();
  }
  drawSelection() {
    this.app.view.refresh('task-table');
  }
}
