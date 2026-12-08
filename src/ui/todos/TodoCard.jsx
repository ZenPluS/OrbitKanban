// Note card of the to-do lists: drag handle, pin, note, checklist and the edit and delete actions.
import { Checkbox } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { BarButton } from '../kit/BarButton.jsx';

export function TodoCard({ card }) {
  const app = useApp(), { t, fill } = useText(), page = app.todoPage, label = card.title || t("Untitled card");
  const action = (attribute, icon, text, onClick, attributes = {}) => <BarButton appearance="subtle" {...{ [attribute]: card.id }} {...attributes} title={text} aria-label={text + ': ' + label} icon={<Icon name={icon} />} onClick={onClick} />;
  const edit = () => { const current = page.currentCard(card.id); if (current) page.edit(current); };
  const remove = () => { const current = page.currentCard(card.id); if (current) page.remove(current); };
  return (
    <article className={classes('todo-card', card.pinned && 'is-pinned')} data-todo={card.id} style={page.cardStyle(card.color)}>
      <header>
        {/* The grip of DragHandle, draggable because the cards move by their handle. */}
        <button type="button" className="drag-handle" data-drag-handle="" draggable="true" title={t("Drag to reorder, or use the ↑ ↓ keys")} aria-label={fill("Reorder “{0}”", label)} />
        <h2>{label}</h2>
        {action('data-todo-pin', 'pin', card.pinned ? t("Unpin card") : t("Pin card"), () => page.togglePin(card.id), { 'aria-pressed': String(card.pinned) })}
      </header>
      {Boolean(card.text) && <div className="todo-text" dangerouslySetInnerHTML={{ __html: page.noteHtml(card) }} />}
      {card.items.length > 0 && <ul className="todo-items">{card.items.map(item => <TodoItem key={item.id} card={card} item={item} />)}</ul>}
      <footer>{action('data-todo-edit', 'edit', t("Edit card"), edit)}{action('data-todo-delete', 'close', t("Delete card"), remove)}</footer>
    </article>
  );
}

function TodoItem({ card, item }) {
  const page = useApp().todoPage, key = page.pendingKey(card.id, item.id), saving = page.pending.has(key);
  return (
    <li className={item.done ? 'is-done' : ''}>
      <Checkbox data-todo-item={item.id} checked={saving ? page.pending.get(key) : Boolean(item.done)} disabled={saving} onChange={event => page.toggleItem(card.id, item.id, event.target.checked)} label={<span className="todo-item-label" dangerouslySetInnerHTML={{ __html: page.noteHtml(item) }} />} />
    </li>
  );
}
