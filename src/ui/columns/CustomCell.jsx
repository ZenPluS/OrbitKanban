// Cell of a custom column in the task or issue table: choices, references, links, dates and plain values.
import { ColumnSchema, PlatformLinks, TaskOrder } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { ChoiceButton } from '../kit/ChoiceButton.jsx';
import { Pill } from '../kit/Pill.jsx';
import { ReferenceChips } from '../kit/ReferenceChips.jsx';

const withoutScheme = value => value.replace(/^https?:\/\//i, '');

// Content of a plain cell: links and dates keep their markup, other values their text.
const cellValue = (field, value, text, t) => {
  if (field.type === 'url' && value) return <a className="portal-link" href={value} data-open-url="" title={`${t("Open in the default browser")}: ${value}`}>{withoutScheme(value)}<Icon name="external" /></a>;
  if (field.type === 'platform' && value) {
    const url = PlatformLinks.platformLink(field, value);
    return url ? <a className="portal-link" href={url} data-open-url="" title={`${t("Open in the default browser")}: ${url}`}>{/^https?:\/\//i.test(value) ? withoutScheme(value) : value}<Icon name="external" /></a> : value;
  }
  if (field.type === 'date' && value) return <span className="date-pill" style={{ '--date': TaskOrder.dateColor(value) }}>{text}</span>;
  return text || '—';
};

// cell carries the pinned class and offset of the column.
export function CustomCell({ record, field, kind = 'tasks', cell = {} }) {
  const app = useApp(), { t } = useText(), value = app.cells.customValue(record, field), text = app.cells.customText(value, field);
  if (field.type === 'multiselect') return <td className={classes('tags-cell custom-cell', cell.className)} style={cell.style}><ChoiceButton record={record} field={field} kind={kind} /></td>;
  if (field.type === 'select') {
    const option = ColumnSchema.choices(field).find(option => option.id === value);
    return <td className={classes('custom-cell', cell.className)} style={cell.style}>{option ? <Pill name={option.name} color={option.color} extra="tag-pill" /> : '—'}</td>;
  }
  if (ColumnSchema.REFERENCE_TYPES.includes(field.type)) {
    return <td className={classes('custom-cell reference-cell', cell.className)} style={cell.style} title={text}>{value.length ? <span className="reference-chips"><ReferenceChips tasks={app.cells.referenceTasks(value)} /></span> : '—'}</td>;
  }
  return <td className={classes('custom-cell', cell.className)} style={cell.style} title={text}><span>{cellValue(field, value, text, t)}</span></td>;
}
