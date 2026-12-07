// Editors of the built-in task columns in the task form, with the markup of the legacy task editor.
import { useContext } from 'react';
import { flushSync } from 'react-dom';
import { useApp, useText } from '../view/AppContext.js';
import { Options } from '../kit/Options.jsx';
import { boxProps, controlProps } from '../controls/FieldProps.js';
import { FieldError } from '../controls/FieldError.jsx';
import { RequiredText } from '../controls/RequiredText.jsx';
import { FormCodeContext } from '../controls/FormCode.js';

function CodeField({ task, box }) {
  const { t } = useText(), code = useContext(FormCodeContext);
  return (
    <label {...boxProps(box, 'field')}>
      <RequiredText box={box}>{t("Portal code")}</RequiredText>
      <input name="code" maxLength={200} defaultValue={task.code ?? ''} placeholder={t("e.g. PRJ-1042")} {...controlProps(box)}
        onInput={event => { const value = event.currentTarget.value; flushSync(() => code?.set(value)); }} />
      <FieldError box={box} />
    </label>
  );
}

function EffortFields({ task, box }) {
  const app = useApp(), { t, fill } = useText(), perDay = app.state.data.settings.hoursPerDay;
  const days = Math.floor(task.effortHours / perDay), hours = Math.round((task.effortHours - days * perDay) * 100) / 100;
  return (
    <div {...boxProps(box, 'form-grid task-effort-fields')}>
      <label className="field">
        <span className="task-effort-label"><RequiredText box={box}>{t("Effort in days ")}</RequiredText><small>{fill("1 day = {0} hours", perDay)}</small></span>
        <input name="days" type="number" min="0" step="0.01" defaultValue={days} {...controlProps(box)} />
      </label>
      <label className="field">{t("Additional effort in hours")}<input name="hours" type="number" min="0" step="0.01" defaultValue={hours} {...controlProps(box)} /></label>
      <FieldError box={box} />
    </div>
  );
}

// Label text, then the control: the layout of the plain built-in editors.
function PlainField({ label, box, children }) {
  const { t } = useText();
  return (
    <label {...boxProps(box, 'field')}>
      <RequiredText box={box}>{t(label)}</RequiredText>
      {children}
      <FieldError box={box} />
    </label>
  );
}

export function TaskFieldEditor({ id, task, box }) {
  const app = useApp(), { t } = useText(), { settings } = app.state.data, control = controlProps(box);
  switch (id) {
    case 'code': return <CodeField task={task} box={box} />;
    case 'sequence': return <PlainField label="Sequence" box={box}><input name="sequence" type="number" min="0" step="1" defaultValue={`${task.sequence}`} {...control} /></PlainField>;
    case 'urgency': return <PlainField label="Urgency" box={box}><select name="urgencyId" defaultValue={task.urgencyId} {...control}><Options items={settings.urgencies} all="Unassigned" /></select></PlainField>;
    case 'status': return <PlainField label="Status" box={box}><select name="statusId" defaultValue={task.statusId} {...control}><Options items={settings.statuses} all="Unassigned" /></select></PlainField>;
    case 'releaseDate': return <PlainField label="Release date" box={box}><input name="releaseDate" type="date" defaultValue={task.releaseDate ?? ''} {...control} /></PlainField>;
    case 'effort': return <EffortFields task={task} box={box} />;
    case 'hidden': return (
      <label {...boxProps(box, 'field full checkbox-field')}>
        <input type="checkbox" name="hidden" defaultChecked={Boolean(task.hidden)} />{t(" Hide from the task list only (still visible in milestones and kanban)")}
      </label>
    );
    default: return null;
  }
}
