// Button of a multiple-choice column that opens the labels menu; in a form, onChoose receives the chosen option ids.
import { ColumnSchema } from '../shared.js';
import { useApp } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { Pill } from './Pill.jsx';

export function ChoiceButton({ record, field, kind, values = record.customFields?.[field.id] || [], onChoose }) {
  const app = useApp(), chosen = ColumnSchema.choices(field).filter(option => values.includes(option.id));
  return (
    <button type="button" className="task-tags-button" data-choice-picker={`${kind}:${record.id}:${field.id}`} data-choice-kind={kind} data-choice-record={record.id} data-choice-field={field.id} aria-haspopup="dialog" aria-expanded="false" aria-label={field.name}
      onClick={event => app.cells.openChoicePicker(event.currentTarget, onChoose)}>
      <span className="tag-chips">{chosen.length ? chosen.map(option => <Pill key={option.id} name={option.name} color={option.color} extra="tag-pill" />) : <span className="muted">+ {field.name}</span>}</span>
      <Icon name="chevron-down" />
    </button>
  );
}
