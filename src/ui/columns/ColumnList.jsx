// Column editor: visibility, pin and order of the columns of a list. It edits the array given by columns() in place, then calls onEdit.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { DragHandle } from '../kit/DragHandle.jsx';
import { useSortable } from './useSortable.js';

export function ColumnList({ id, kind, region, columns: source, settings: settingsOf, onEdit = () => {} }) {
  const app = useApp(), { t } = useText();
  useRegion(region);
  const columns = source(), settings = settingsOf();
  const container = useSortable('.column-row', (from, to) => { columns.splice(to, 0, ...columns.splice(from, 1)); app.view.refresh(region); onEdit(); });
  // Like the markup it replaces, the editor puts focus back on the control used, or on the other arrow when that one is now disabled.
  const redraw = selector => {
    app.view.refresh(region); onEdit();
    const element = container.current.querySelector(selector);
    if (element?.disabled) element.closest('li').querySelector('[data-column-move]:not([disabled])')?.focus();
    else element?.focus();
  };
  const togglePin = column => {
    if (column.pinned) delete column.pinned; else column.pinned = true;
    redraw(`[data-column-pin="${CSS.escape(column.id)}"]`);
  };
  const toggleVisible = (column, checked) => {
    if (!checked && columns.filter(item => item.visible).length === 1) { app.notifier.notify("At least one column must stay visible.", true); return; }
    column.visible = checked;
    redraw(`[data-column-visible="${CSS.escape(column.id)}"]`);
  };
  const move = (column, offset) => {
    const index = columns.indexOf(column), target = index + offset;
    if (target < 0 || target >= columns.length) return;
    [columns[index], columns[target]] = [columns[target], columns[index]];
    redraw(`[data-column-move="${CSS.escape(`${column.id}:${offset}`)}"]`);
  };
  return (
    <div id={id} ref={container}>
      <ol className="column-editor">
        {columns.map((column, index) => {
          const def = app.columns.columnDef(column.id, kind, settings), name = def.field ? def.name : t(def.name), pin = t(column.pinned ? "Unpin column" : "Pin column");
          return (
            <li key={column.id} className={`column-row ${column.visible ? '' : 'is-off'}`}>
              <DragHandle name={name} />
              <span className="order-number">{String(index + 1).padStart(2, '0')}</span>
              <label className="column-toggle"><input type="checkbox" data-column-visible={column.id} checked={Boolean(column.visible)} onChange={event => toggleVisible(column, event.target.checked)} /><span>{name}</span></label>
              {def.sort && <span className="column-tag" title={t("Click the header to sort")}><Icon name="sort" />{t("Sortable")}</span>}
              <button type="button" className={`icon-button column-pin ${column.pinned ? 'is-pinned' : ''}`} data-column-pin={column.id} aria-pressed={String(Boolean(column.pinned))} title={pin} aria-label={`${pin}: ${name}`} onClick={() => togglePin(column)}><Icon name="pin" /></button>
              <button type="button" className="icon-button" data-column-move={`${column.id}:-1`} disabled={index === 0} title={t("Move up")} aria-label={`${t("Move up")}: ${name}`} onClick={() => move(column, -1)}><Icon name="arrow-up" /></button>
              <button type="button" className="icon-button" data-column-move={`${column.id}:1`} disabled={index === columns.length - 1} title={t("Move down")} aria-label={`${t("Move down")}: ${name}`} onClick={() => move(column, 1)}><Icon name="arrow-down" /></button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
