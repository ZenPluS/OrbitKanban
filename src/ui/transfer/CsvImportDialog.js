// CSV import of tasks and issues.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { CsvParser } from '../shared.js';
import { CsvImportForm } from './CsvImportForm.jsx';

export class CsvImportDialog extends Component {
  async csvImportDialog(file, kind) {
    if (file.size > CsvParser.MAX_BYTES) throw new Error(this.t("The CSV exceeds the 16 MB limit."));
    const buffer = await file.arrayBuffer();
    this.app.modal.openModal(createElement(CsvImportForm, { fileName: file.name, buffer, kind }));
  }
}
