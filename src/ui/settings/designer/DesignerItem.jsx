// Field item of the designed form: an inert preview of the editor control that can be selected, dragged and moved with the keyboard.
import { useApp, useText } from '../../view/AppContext.js';
import { classes } from '../../kit/classes.js';
import { DesignerFieldPreview } from './DesignerFieldPreview.jsx';

// place = { id, span, column, row, rich } from taskForm.planTaskLayout.
export function DesignerItem({ session, place }) {
  const app = useApp(), { t } = useText(), field = session.byId.get(place.id), required = session.required(place.id);
  const selected = session.selection.type === 'field' && session.selection.id === place.id;
  return (
    <div className={classes('designer-item', place.rich && 'is-rich-field', selected && 'is-selected')} data-designer-field={place.id} tabIndex={0} role="button"
      aria-label={app.taskLayout.layoutFieldName(field) + (required ? ` (${t("Required")})` : '')} aria-pressed={selected ? 'true' : session.pressed.has(place.id) ? 'false' : undefined}
      style={{ gridColumn: `${place.column} / span ${place.span}`, gridRow: String(place.row) }}>
      <div className="designer-item-body" inert><DesignerFieldPreview field={field} required={required} /></div>
    </div>
  );
}
