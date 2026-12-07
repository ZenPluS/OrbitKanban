// Button of a predecessor column that opens the task menu; in a form, onChoose receives the chosen task ids.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { ReferenceChips } from './ReferenceChips.jsx';

export function ReferenceButton({ record, field, values, onChoose }) {
  const app = useApp(), { t } = useText(), tasks = app.cells.referenceTasks(values);
  return (
    <button type="button" className="task-tags-button reference-picker" data-choice-picker={`tasks:${record.id}:${field.id}`} data-choice-kind="tasks" data-choice-record={record.id} data-choice-field={field.id} aria-haspopup="dialog" aria-expanded="false" aria-label={field.name}
      onClick={event => app.cells.openChoicePicker(event.currentTarget, onChoose)}>
      <span className="tag-chips">{tasks.length ? <ReferenceChips tasks={tasks} interactive={false} /> : <span className="muted">+ {t("Choose predecessors")}</span>}</span>
      <Icon name="chevron-down" />
    </button>
  );
}
