// Filter dialog of one list column: text, range, allowed values or the dates present in the list, plus the empty cells.
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button, Checkbox, Select } from '@fluentui/react-components';
import { ColumnFilters, TaskOrder } from '../shared.js';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const EMPTY_CHOICES = [['any', "All"], ['empty', "Empty only"], ['filled', "Non-empty only"]];

// Dates are picked from the ones in the list instead of typed, because the native date input follows the browser's locale (mm/dd in English).
// The ticks live in state because Fluent draws its check mark from it; the save still reads the boxes from the form.
function DateFilterFields({ filter, choices }) {
  const app = useApp(), { t } = useText(), { formatDate } = app.presenter;
  const empty = ColumnFilters.EMPTY_VALUE, onlyEmpty = filter.empty === 'empty';
  const anyDate = filter.empty === 'filled' && !filter.values.length && !filter.min && !filter.max;
  const min = onlyEmpty ? '' : filter.min, max = onlyEmpty ? '' : filter.max;
  const dates = [...new Set([...choices.dates, ...filter.values.filter(value => value !== empty)])].sort();
  const bounds = [...new Set([...choices.dates, min, max].filter(Boolean))].sort();
  const [checked, setChecked] = useState(() => new Set(onlyEmpty ? [empty] : anyDate ? choices.dates : filter.values));
  const checkAll = all => flushSync(() => setChecked(new Set(all ? [empty, ...dates] : [])));
  const toggle = (value, on) => flushSync(() => setChecked(current => {
    const next = new Set(current);
    if (on) next.add(value); else next.delete(value);
    return next;
  }));
  const option = (value, label, color, count) => (
    <Checkbox key={value} className="date-filter-option" name="values" value={value} checked={checked.has(value)} onChange={(_event, data) => toggle(value, data.checked === true)}
      label={<><span className="date-pill" style={{ '--date': color }}><Icon name="calendar" />{label}</span><span className="tiny-count">{count}</span></>} />
  );
  // Without a bound the first option stays selected by default, like the markup without a selected option.
  const bound = (name, selected) => (
    <Select name={name} defaultValue={selected || undefined}><option value="">{t("No limit")}</option>{bounds.map(date => <option key={date} value={date}>{formatDate(date)}</option>)}</Select>
  );
  return (
    <>
      <fieldset className="field full filter-group"><legend>{t("Dates in the list")}</legend>
        <div className="filter-option-tools">
          <Button type="button" size="small" data-check-dates="all" onClick={() => checkAll(true)}>{t("Select all")}</Button>
          <Button type="button" size="small" appearance="subtle" data-check-dates="none" onClick={() => checkAll(false)}>{t("Deselect all")}</Button>
        </div>
        <div className="filter-options date-filter-options">
          {option(empty, t("Unassigned"), '#929bb2', choices.empty)}{dates.map(date => option(date, formatDate(date), TaskOrder.dateColor(date), choices.counts.get(date) || 0))}
        </div>
      </fieldset>
      <FieldBox label={t("From")}>{bound('min', min)}</FieldBox><FieldBox label={t("To")}>{bound('max', max)}</FieldBox>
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
    <form id="column-filter-form" ref={form} onSubmit={submit}><DialogHeading title={t("Filter column") + ': ' + name} close={false} /><div className="form-grid">
      {isDate ? <DateFilterFields filter={filter} choices={choices} /> :
        range ? <><FieldBox label={t("From")}><TextInput name="min" type="number" step="any" defaultValue={filter.min ?? ''} /></FieldBox><FieldBox label={t("To")}><TextInput name="max" type="number" step="any" defaultValue={filter.max ?? ''} /></FieldBox></> :
          options ? <fieldset className="field full filter-group"><legend>{t("Allowed values")}</legend><div className="filter-options">{options.map((option, index) => <Checkbox key={index} name="values" value={String(option.value ?? '')} defaultChecked={filter.values.includes(String(option.value))} label={option.name} />)}</div></fieldset> :
            <FieldBox label={t("Contains")} className="full"><TextInput name="text" maxLength={200} defaultValue={filter.text ?? ''} /></FieldBox>}
      {!isDate && <FieldBox label={t("Empty cells")} className="full"><Select name="empty" defaultValue={filter.empty}>{EMPTY_CHOICES.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</Select></FieldBox>}
    </div><div className="modal-actions"><Button type="button" id="clear-one-filter" onClick={onClear}>{t("Remove filter")}</Button><span className="spacer" /><Button type="button" data-close="">{t("Cancel")}</Button><Button type="submit" appearance="primary">{t("Apply")}</Button></div></form>
  );
}
