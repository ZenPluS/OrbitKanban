// Grip of a row in a list ordered by SortableList: drag it, or use the arrow keys while it has focus.
import { useText } from '../view/AppContext.js';

export function DragHandle({ name }) {
  const { t, fill } = useText();
  return <button type="button" className="drag-handle" data-drag-handle="" title={t("Drag to reorder, or use the ↑ ↓ keys")} aria-label={fill("Reorder “{0}”", name)} />;
}
