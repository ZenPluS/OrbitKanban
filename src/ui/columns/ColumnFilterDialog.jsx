// Filter dialog of one list column: text, range, allowed values or the dates present in the list, plus the empty cells.
import { useRef } from 'react';
import { ColumnFilters, TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const EMPTY_CHOICES = [['any', "All"], ['empty', "Empty only"], ['filled', "Non-empty only"]];

// Dates are picked from the ones in the list instead of typed, because the native date input follows the browser's locale (mm/dd in English).
function DateFilterFields({ filter, choices, form }) {
  const app = useApp(), { t } = useText(), { formatDate } = app.presenter;
  const empty = ColumnFilters.EMPTY_VALUE, onlyEmpty = filter.empty === 'empty';
  const anyDate = filter.empty === 'filled' && !filter.values.length && !filter.min && !filter.max;
  const checked = new Set(onlyEmpty ? [empty] : anyDate ? choices.dates : filter.values);
  const min = onlyEmpty ? '' : filter.min, max = onlyEmpty ? '' : filter.max;
  const dates = [...new Set([...choices.dates, ...filter.values.filter(value => value !== empty)])].sort();
  const bounds = [...new Set([...choices.dates, min, max].filter(Boolean))].sort();
  const checkAll = all => form.current.querySelectorAll('input[name="values"]').forEach(box => { box.checked = all; });
  const option = (value, label, color, count) => (
    <label key={value} className="date-filter-option"><input type="checkbox" name="values" value={value} defaultChecked={checked.has(value)} /><span className="date-pill" style={{ '--date': color }}><Icon name="calendar" />{label}</span><span className="tiny-count">{count}</span></label>
  );
  // Without a bound the first option stays selected by default, like the markup without a selected option.
  const bound = (name, selected) => (
    <select name={name} defaultValue={selected || undefined}><option value="">—</option>{bounds.map(date => <option key={date} value={date}>{formatDate(date)}</option>)}</select>
  );
  return (
    <>
      <fieldset className="field full filter-options date-filter-options"><legend>{t("Dates in the list")}</legend>
        <div className="filter-option-tools"><button type="button" className="button small" data-check-dates="all" onClick={() => checkAll(true)}>{t("Select all")}</button><button type="button" className="button small subtle" data-check-dates="none" onClick={() => checkAll(false)}>{t("Deselect all")}</button></div>
        {option(empty, t("Unassigned"), '#929bb2', choices.empty)}{dates.map(date => option(date, formatDate(date), TaskOrder.dateColor(date), choices.counts.get(date) || 0))}</fieldset>
      <label className="field">{t("From")}{bound('min', min)}</label><label className="field">{t("To")}{bound('max', max)}</label>
      <p className="full filter-note">{t("Ticked dates and the range add up: a row is shown when it matches at least one of them.")}</p>
    </>
  );
}

export function ColumnFilterDialog({ name, filter, spec, choices, onClear, onSubmit }) {
  const app = useApp(), { t } = useText(), form = useRef(null), isDate = spec.type === 'date';
  const range = ['number', 'effort'].includes(spec.type), options = spec.type === 'boolean' ? [{ value: 'true', name: t("Yes") }, { value: 'false', name: t('No') }] : ['select', 'multiselect'].includes(spec.type) ? spec.options : undefined;
  const submit = app.notifier.action(event => {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  });
  return (
    <form id="column-filter-form" ref={form} onSubmit={submit}><div className="modal-heading"><h2>{t("Filter column") + ': ' + name}</h2></div><div className="form-grid">
      {isDate ? <DateFilterFields filter={filter} choices={choices} form={form} /> :
        range ? <><label className="field">{t("From")}<input name="min" type="number" step="any" defaultValue={filter.min ?? ''} /></label><label className="field">{t("To")}<input name="max" type="number" step="any" defaultValue={filter.max ?? ''} /></label></> :
          options ? <fieldset className="field full filter-options"><legend>{t("Allowed values")}</legend>{options.map((option, index) => <label key={index}><input type="checkbox" name="values" value={String(option.value ?? '')} defaultChecked={filter.values.includes(String(option.value))} />{' '}{option.name}</label>)}</fieldset> :
            <label className="field full">{t("Contains")}<input name="text" maxLength={200} defaultValue={filter.text ?? ''} /></label>}
      {!isDate && <label className="field full">{t("Empty cells")}<select name="empty" defaultValue={filter.empty}>{EMPTY_CHOICES.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select></label>}
    </div><div className="modal-actions"><button type="button" className="button" id="clear-one-filter" onClick={onClear}>{t("Remove filter")}</button><span className="spacer" /><button type="button" className="button" data-close="">{t("Cancel")}</button><button className="button primary" type="submit">{t("Apply")}</button></div></form>
  );
}
