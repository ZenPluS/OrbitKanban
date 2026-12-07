// Editors of the built-in task columns in the task form, on the Fluent fields and controls of the dialogs.
import { useContext } from 'react';
import { flushSync } from 'react-dom';
import { Checkbox, Field, Select } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { Options } from '../kit/Options.jsx';
import { FieldBox, requiredMark } from '../kit/FieldBox.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { boxProps, requiredProps } from '../controls/FieldProps.js';
import { FieldError } from '../controls/FieldError.jsx';
import { FormCodeContext } from '../controls/FormCode.js';

function CodeField({ task, box }) {
  const { t } = useText(), code = useContext(FormCodeContext);
  return (
    <FieldBox box={box} label={t("Portal code")}>
      <TextInput name="code" maxLength={200} defaultValue={task.code ?? ''} placeholder={t("e.g. PRJ-1042")} {...requiredProps(box)}
        onInput={event => { const value = event.currentTarget.value; flushSync(() => code?.set(value)); }} />
    </FieldBox>
  );
}

// Days and extra hours are one required column: both inputs share its mark, its error and its place in the grid.
function EffortFields({ task, box }) {
  const app = useApp(), { t, fill } = useText(), perDay = app.state.data.settings.hoursPerDay;
  const days = Math.floor(task.effortHours / perDay), hours = Math.round((task.effortHours - days * perDay) * 100) / 100;
  const control = { ...requiredProps(box), 'aria-describedby': box?.error || undefined }, state = box?.error ? 'error' : 'none';
  return (
    <div {...boxProps(box, 'form-grid task-effort-fields')}>
      <Field className="field" label={{ children: t("Effort in days ").trim(), required: requiredMark(box, t) }} hint={fill("1 day = {0} hours", perDay)} validationState={state}>
        <TextInput name="days" type="number" min="0" step="0.01" defaultValue={String(days)} {...control} />
      </Field>
      <Field className="field" label={t("Additional effort in hours")} validationState={state}>
        <TextInput name="hours" type="number" min="0" step="0.01" defaultValue={String(hours)} {...control} />
      </Field>
      <FieldError box={box} />
    </div>
  );
}

export function TaskFieldEditor({ id, task, box }) {
  const app = useApp(), { t, term } = useText(), { settings } = app.state.data, control = requiredProps(box);
  switch (id) {
    case 'code': return <CodeField task={task} box={box} />;
    case 'sequence': return <FieldBox box={box} label={t("Sequence")}><TextInput name="sequence" type="number" min="0" step="1" defaultValue={`${task.sequence}`} {...control} /></FieldBox>;
    case 'urgency': return <FieldBox box={box} label={t("Urgency")}><Select name="urgencyId" defaultValue={task.urgencyId} {...control}><Options items={settings.urgencies} all="Unassigned" /></Select></FieldBox>;
    case 'status': return <FieldBox box={box} label={t("Status")}><Select name="statusId" defaultValue={task.statusId} {...control}><Options items={settings.statuses} all="Unassigned" /></Select></FieldBox>;
    // "Release date" is a default column name, so its translation is a term.
    case 'releaseDate': return <FieldBox box={box} label={term("Release date")}><TextInput name="releaseDate" type="date" defaultValue={task.releaseDate ?? ''} {...control} /></FieldBox>;
    case 'effort': return <EffortFields task={task} box={box} />;
    case 'hidden': return (
      <div {...boxProps(box, 'field full checkbox-field')}>
        <Checkbox name="hidden" defaultChecked={Boolean(task.hidden)} label={t(" Hide from the task list only (still visible in milestones and kanban)").trim()} />
      </div>
    );
    default: return null;
  }
}
