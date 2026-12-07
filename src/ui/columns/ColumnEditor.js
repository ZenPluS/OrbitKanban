// Column visibility, pinning and order: the settings editors and the dialog of the lists, drawn by ColumnList.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { ColumnsDialog } from './ColumnsDialog.jsx';

export class ColumnEditor extends Component {
  // The settings editors draw the columns of the draft; the arguments stay for the callers that pass them.
  columnEditor(container, columns, kind = 'tasks', settings = this.state.data.settings) {
    this.app.view.refresh('settings-column-editors');
  }
  columnsDialog(kind = 'tasks') {
    this.app.modal.openModal(createElement(ColumnsDialog, { kind, columns: this.configuredColumns(kind) }));
  }
}