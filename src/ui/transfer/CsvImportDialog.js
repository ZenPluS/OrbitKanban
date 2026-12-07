// CSV import of tasks and issues.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { ColumnSchema, CsvParser } from '../shared.js';
import { CsvImportForm } from './CsvImportForm.jsx';

export class CsvImportDialog extends Component {
  csvButton(kind) {
    return `<button class="button" id="import-csv-${kind}" type="button">${this.esc(this.t("Import CSV"))}</button><input type="file" id="csv-file-${kind}" accept=".csv,.tsv,text/csv,text/tab-separated-values" hidden>`;
  }
  wireCsvImport(kind) {
    const fileInput = this.$(`#csv-file-${kind}`);
    this.$(`#import-csv-${kind}`).onclick = () => fileInput.click();
    fileInput.onchange = this.app.notifier.action(async () => { const file = fileInput.files[0]; fileInput.value = ''; if (file) await this.csvImportDialog(file, kind); });
  }
  async csvImportDialog(file, kind) {
    if (file.size > CsvParser.MAX_BYTES) throw new Error(this.t("The CSV exceeds the 16 MB limit."));
    const buffer = await file.arrayBuffer();
    this.app.modal.openModal(createElement(CsvImportForm, { fileName: file.name, buffer, kind }));
  }
  pruneColumnEditors(form, kind) {
    for (const field of ColumnSchema.BUILTIN_FIELDS[kind]) {
      if (this.hasColumn(field.id, kind)) continue;
      const names = field.id === 'effort' ? ['days', 'hours'] : [field.property];
      for (const name of names) if (name) form.querySelector(`[name="${name}"]`)?.closest('.field')?.remove();
      if (field.type === 'richtext') form.querySelector(`#${field.id}-editor`)?.closest('.field')?.remove();
    }
  }
}
