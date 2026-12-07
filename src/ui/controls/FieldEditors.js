// Reads the custom field editors of the task and issue forms back into column values.
import { Component } from '../core/Component.js';
import { ColumnSchema, ColumnValidator, PlatformLinks } from '../shared.js';

export class FieldEditors extends Component {
  readCustomEditors(form, kind) {
    const values = {}, entries = new FormData(form);
    for (const field of ColumnSchema.fieldsOf(this.state.data.settings, kind)) {
      let value;
      if (field.type === 'richtext') value = this.app.richText.sanitize(document.getElementById(`editor-${field.id}`).innerHTML);
      else if (field.type === 'child') continue;
      else if (['multiselect', 'parent'].includes(field.type)) value = entries.getAll(field.id);
      else {
        const raw = entries.get(field.id);
        value = raw === '' || raw === null ? undefined : field.type === 'boolean' ? raw === 'true' : ['number', 'effort'].includes(field.type) ? Number(raw) : field.type === 'url' ? PlatformLinks.normalizeUrl(raw) : field.type === 'platform' ? PlatformLinks.platformValue(field, raw) || undefined : raw;
      }
      ColumnValidator.validateValue(value, field);
      if (value !== undefined && value !== '' && !(Array.isArray(value) && !value.length)) values[field.id] = value;
    }
    return values;
  }
}
