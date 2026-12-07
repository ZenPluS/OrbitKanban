// Task editor dialog.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { TaskEditor } from './TaskEditor.jsx';

export class TaskDialog extends Component {
  taskDialog(existing) {
    const t = existing || {
      id: this.uid(), code: '', sequence: Math.max(0, ...this.state.data.tasks.map(t => t.sequence)) + 1, description: '',
      statusId: this.hasColumn('status') ? this.state.data.settings.statuses[0]?.id || '' : '', urgencyId: this.hasColumn('urgency') ? this.state.data.settings.urgencies[Math.min(2, this.state.data.settings.urgencies.length - 1)]?.id || '' : '',
      effortHours: 0, releaseDate: '', notes: '', hidden: false, highlightId: '', tagIds: []
    };
    this.app.modal.openModal(createElement(TaskEditor, { task: t, existing: Boolean(existing) }));
  }
  linkedCounts() {
    const counts = new Map();
    for (const task of this.state.data.tasks) { const code = task.code.trim().toUpperCase(); if (code) counts.set(code, (counts.get(code) || 0) + 1); }
    return counts;
  }
}
