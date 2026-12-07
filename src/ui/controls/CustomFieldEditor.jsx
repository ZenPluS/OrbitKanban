// Editor of one custom column in the forms, on the Fluent fields and controls of the dialogs.
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Select } from '@fluentui/react-components';
import { ColumnSchema } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { ChoiceButton } from '../kit/ChoiceButton.jsx';
import { ReferenceButton } from '../kit/ReferenceButton.jsx';
import { ReferenceChips } from '../kit/ReferenceChips.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { requiredProps, useChoiceControl } from './FieldProps.js';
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
  const app = useApp(), { t } = useText(), value = record.customFields?.[field.id], control = requiredProps(box);
  if (field.type === 'richtext') return <RichEditor id={`editor-${field.id}`} label={field.name} html={value || ''} translateLabel={false} box={box} />;
  if (field.type === 'platform') return <PlatformField field={field} value={value} box={box} />;
  if (field.type === 'child') {
    const tasks = app.cells.referenceTasks(app.cells.referenceIds(record, field));
    return (
      <FieldBox box={box} className="reference-field" label={field.name} hint={t("Filled in automatically from the tasks that list this one as a predecessor.")}>
        <div className="reference-chips" data-reference-field={field.id}>{tasks.length ? <ReferenceChips tasks={tasks} interactive={false} /> : <span className="muted">{t("No successors yet")}</span>}</div>
      </FieldBox>
    );
  }
  let input;
  if (field.type === 'parent' || field.type === 'multiselect') input = <ChosenValues field={field} record={record} kind={kind} initial={value || []} box={box} onEdit={onEdit} />;
  else if (field.type === 'boolean') input = (
    <Select name={field.id} defaultValue={value === true ? 'true' : value === false ? 'false' : ''} {...control}>
      <option value="">—</option>
      <option value="true">{t("Yes")}</option>
      <option value="false">{t("No")}</option>
    </Select>
  );
  else if (field.type === 'select') input = (
    <Select name={field.id} defaultValue={value || ''} {...control}>
      <option value="">—</option>
      {ColumnSchema.choices(field).map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
    </Select>
  );
  else {
    const numeric = NUMERIC.includes(field.type);
    input = <TextInput name={field.id} type={field.type === 'date' ? 'date' : numeric ? 'number' : 'text'} step={numeric ? 'any' : undefined} maxLength={numeric ? undefined : 200000} min={field.type === 'effort' ? '0' : undefined} defaultValue={String(value ?? '')} {...control} />;
  }
  return (
    <FieldBox box={box} className={field.type === 'parent' ? 'reference-field' : undefined} label={field.name} hint={field.type === 'effort' ? t("Value in hours") : undefined}>
      {input}
    </FieldBox>
  );
}
