// Editor of one custom column in the task form, with the same markup as fieldEditors.customEditors.
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { ColumnSchema } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { ChoiceButton } from '../kit/ChoiceButton.jsx';
import { ReferenceButton } from '../kit/ReferenceButton.jsx';
import { ReferenceChips } from '../kit/ReferenceChips.jsx';
import { classes } from '../kit/classes.js';
import { boxProps, controlProps, useChoiceControl } from './FieldProps.js';
import { FieldError } from './FieldError.jsx';
import { RequiredText } from './RequiredText.jsx';
import { PlatformField } from './PlatformField.jsx';
import { RichEditor } from './RichEditor.jsx';

const NUMERIC = ['number', 'effort'];

// Multiple-choice and predecessor values live in hidden inputs, read with FormData like the legacy markup form.
function ChosenValues({ field, record, kind, initial, box, onEdit }) {
  const [values, setValues] = useState(initial), ref = useChoiceControl(box);
  const choose = chosen => {
    flushSync(() => setValues(chosen));
    onEdit?.(field.id);
  };
  return (
    <div ref={ref}>
      {field.type === 'parent' ? <ReferenceButton record={record} field={field} values={values} onChoose={choose} /> : <ChoiceButton record={record} field={field} kind={kind} values={values} onChoose={choose} />}
      {values.map(value => <input key={value} type="hidden" name={field.id} value={value} />)}
    </div>
  );
}

export function CustomFieldEditor({ field, record, kind = 'tasks', box, onEdit }) {
  const app = useApp(), { t } = useText(), value = record.customFields?.[field.id];
  if (field.type === 'richtext') return <RichEditor id={`editor-${field.id}`} label={field.name} html={value || ''} translateLabel={false} box={box} />;
  if (field.type === 'platform') return <PlatformField field={field} value={value} box={box} />;
  if (field.type === 'child') {
    const tasks = app.cells.referenceTasks(app.cells.referenceIds(record, field));
    return (
      <div {...boxProps(box, 'field reference-field')}>
        <span className="field-label"><RequiredText box={box}>{field.name}</RequiredText></span>
        <div className="reference-chips" data-reference-field={field.id}>{tasks.length ? <ReferenceChips tasks={tasks} interactive={false} /> : <span className="muted">{t("No successors yet")}</span>}</div>
        <small>{t("Filled in automatically from the tasks that list this one as a predecessor.")}</small>
        <FieldError box={box} />
      </div>
    );
  }
  let input;
  if (field.type === 'parent' || field.type === 'multiselect') input = <ChosenValues field={field} record={record} kind={kind} initial={value || []} box={box} onEdit={onEdit} />;
  else if (field.type === 'boolean') input = (
    <select name={field.id} defaultValue={value === true ? 'true' : value === false ? 'false' : ''} {...controlProps(box)}>
      <option value="">—</option>
      <option value="true">{t("Yes")}</option>
      <option value="false">{t("No")}</option>
    </select>
  );
  else if (field.type === 'select') input = (
    <select name={field.id} defaultValue={value || ''} {...controlProps(box)}>
      <option value="">—</option>
      {ColumnSchema.choices(field).map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
    </select>
  );
  else {
    const numeric = NUMERIC.includes(field.type);
    input = <input name={field.id} type={field.type === 'date' ? 'date' : numeric ? 'number' : 'text'} step={numeric ? 'any' : undefined} maxLength={numeric ? undefined : 200000} min={field.type === 'effort' ? '0' : undefined} defaultValue={value ?? ''} {...controlProps(box)} />;
  }
  return (
    <label {...boxProps(box, classes('field', field.type === 'parent' && 'reference-field'))}>
      <RequiredText box={box}>{field.name}</RequiredText>
      {input}
      {field.type === 'effort' && <small>{t("Value in hours")}</small>}
      <FieldError box={box} />
    </label>
  );
}
