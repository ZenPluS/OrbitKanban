// Per-column filters, their bar and their dialog.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { ColumnFilters, ColumnSchema, CsvImporter } from '../shared.js';
import { ColumnFilterDialog } from './ColumnFilterDialog.jsx';

export class ColumnFilterPanel extends Component {
  #filterSpec(id, kind) {
    if (id === 'linked') return { type: 'number' };
    const key = { status: 'statusId', urgency: 'urgencyId', highlight: 'highlightId', tags: 'tagIds', effort: 'effortHours' }[id] || id;
    return CsvImporter.destinations(this.state.data, kind).find(field => field.id === key) || { type: 'text' };
  }
  columnValue(record, id, kind, context) {
    const field = this.app.columns.columnDef(id, kind)?.field;
    if (field) return field.type === 'richtext' ? this.app.richText.plain(record.customFields?.[id] || '') : ColumnSchema.REFERENCE_TYPES.includes(field.type) ? this.app.cells.referenceTasks(this.app.cells.customValue(record, field)).map(this.app.cells.referenceName) : record.customFields?.[id];
    if (kind === 'issues') return id === 'linked' ? context.get(record.code.trim().toUpperCase()) || 0 : record[id];
    if (id === 'highlight') return this.app.presenter.taskHighlights(record).map(highlight => highlight.id);
    if (id === 'incident' || id === 'problem') return this.matchIssues(record, context)[id === 'incident' ? 'incidents' : 'problems'];
    if (id === 'description' || id === 'notes') return this.app.richText.plain(record[id]);
    return record[{ status: 'statusId', urgency: 'urgencyId', highlight: 'highlightId', tags: 'tagIds', effort: 'effortHours' }[id] || id];
  }
  passesColumnFilters(record, kind, context) {
    return Object.entries(this.state.columnFilters[kind]).every(([id, filter]) => ColumnFilters.matchesFilter(this.columnValue(record, id, kind, context), filter, this.app.columns.columnDef(id, kind)?.type || ({ sequence: 'number', effort: 'effort', releaseDate: 'date', linked: 'number' }[id] || 'text')));
  }
  // Readable text of one column filter, shared by the filter bar and the Excel summary.
  filterSummary(id, kind, filter) {
    const spec = this.#filterSpec(id, kind), empty = ColumnFilters.EMPTY_VALUE;
    if (spec.type === 'date') {
      if (filter.empty === 'empty') return this.t("Unassigned");
      const dates = filter.values.filter(value => value !== empty).sort().map(this.app.presenter.formatDate);
      const range = filter.min || filter.max ? `${filter.min ? this.app.presenter.formatDate(filter.min) : '…'} → ${filter.max ? this.app.presenter.formatDate(filter.max) : '…'}` : '';
      const parts = [...dates, filter.values.includes(empty) && this.t("Unassigned"), range].filter(Boolean);
      return parts.length ? parts.join(', ') : filter.empty === 'filled' ? this.t("All dates") : '';
    }
    const values = filter.values.map(value => value === empty ? this.t("Unassigned") : spec.type === 'boolean' ? this.t(value === 'true' ? "Yes" : 'No') : spec.options?.find(option => String(option.value) === value)?.name || value);
    return [filter.text && `${this.t("Contains")}: ${filter.text}`, filter.min && `${this.t("From")}: ${filter.min}`, filter.max && `${this.t("To")}: ${filter.max}`, values.join(', '), filter.empty !== 'any' && this.t(filter.empty === 'empty' ? "Empty only" : "Non-empty only")].filter(Boolean).join(', ');
  }
  // Rows the other filters would show, so a column's choices and counts match what applying it would give.
  #filterCandidates(id, kind) {
    const all = this.state.columnFilters[kind];
    this.state.columnFilters[kind] = Object.fromEntries(Object.entries(all).filter(([key]) => key !== id));
    try { return kind === 'issues' ? this.app.issues.filteredIssues() : this.app.taskFilter.filteredTasks(); } finally { this.state.columnFilters[kind] = all; }
  }
  #dateFilterChoices(id, kind) {
    const counts = new Map();
    let empty = 0;
    for (const record of this.#filterCandidates(id, kind)) {
      const value = this.columnValue(record, id, kind);
      if (value) counts.set(value, (counts.get(value) || 0) + 1); else empty++;
    }
    return { dates: [...counts.keys()].sort(), counts, empty };
  }
  #dateFilterFromForm(fields, choices) {
    const values = fields.getAll('values').map(String), min = String(fields.get('min') || ''), max = String(fields.get('max') || '');
    const dates = values.filter(value => value !== ColumnFilters.EMPTY_VALUE), withEmpty = values.includes(ColumnFilters.EMPTY_VALUE), filter = ColumnFilters.emptyFilter();
    if (!min && !max && withEmpty && !dates.length) return { ...filter, empty: 'empty' };
    if (!min && !max && choices.dates.length && choices.dates.every(date => dates.includes(date))) return withEmpty ? filter : { ...filter, empty: 'filled' };
    return { ...filter, min, max, values };
  }
  clearColumnFilters(kind) {
    this.state.columnFilters[kind] = {};
    this.app.savedViews.clearActiveSavedView();
    this.app.shell.rerenderPreservingView();
  }
  columnFilterDialog(id, kind) {
    const filter = structuredClone(this.state.columnFilters[kind][id] || ColumnFilters.emptyFilter()), spec = this.#filterSpec(id, kind), isDate = spec.type === 'date';
    const choices = isDate && this.#dateFilterChoices(id, kind);
    const apply = value => { if (ColumnFilters.activeFilter(value)) this.state.columnFilters[kind][id] = value; else delete this.state.columnFilters[kind][id]; this.app.savedViews.clearActiveSavedView(); this.$('#modal').close(); this.app.shell.rerenderPreservingView(); };
    const submit = fields => {
      const next = isDate ? this.#dateFilterFromForm(fields, choices) : { text: String(fields.get('text') || '').trim(), min: String(fields.get('min') || ''), max: String(fields.get('max') || ''), values: fields.getAll('values'), empty: fields.get('empty') };
      if (next.min && next.max && (spec.type === 'date' ? next.min > next.max : Number(next.min) > Number(next.max))) throw new Error(this.t("The minimum exceeds the maximum."));
      if (!ColumnFilters.validFilters({ [id]: next }, [id], { [id]: spec.type })) throw new Error(this.t("Invalid column filter."));
      apply(next);
    };
    this.app.modal.openModal(createElement(ColumnFilterDialog, { name: this.app.columns.columnName(id, kind), filter, spec, choices, onClear: () => apply(ColumnFilters.emptyFilter()), onSubmit: submit }));
  }
}
