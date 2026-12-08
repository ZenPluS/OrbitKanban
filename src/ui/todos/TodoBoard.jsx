// To-do lists page: search, then pinned and other note cards that can be reordered by dragging or with the arrow keys.
import { Fragment } from 'react';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { PageHeading } from '../kit/PageHeading.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { TodoCard } from './TodoCard.jsx';

export function TodoBoard() {
  const app = useApp(), { t } = useText(), page = app.todoPage;
  useRegion('todos');
  const cards = app.state.data.todos || [], visible = page.visibleCards();
  const search = event => { page.query = event.target.value; page.render(); };
  return (
    <>
      <PageHeading title={app.sections.title('todos')} subtitle="Keep notes and checklists together in this organization.">
        <BarButton appearance="primary" id="new-todo" icon={<Icon name="plus" />} onClick={() => page.edit()}>{t("New card")}</BarButton>
      </PageHeading>
      <div id="todo-page">
        <TextInput id="todo-search" className="group-search" type="search" autoComplete="off" value={page.query} placeholder={t("Search cards…")} aria-label={t("Search cards…")} contentBefore={<Icon name="search" />} onChange={search} />
        {visible.length
          ? (
            <div className="todo-grid" onDragStart={event => page.dragStart(event)} onDragOver={event => page.dragOver(event)} onDragEnd={event => page.dragEnd(event)} onDrop={event => page.drop(event)} onKeyDown={event => page.keyDown(event)}>
              {visible.map((card, index) => (
                <Fragment key={card.id}>
                  {visible[0].pinned && (index === 0 || card.pinned !== visible[index - 1].pinned) && <h2 className="todo-grid-label">{card.pinned ? t("Pinned cards") : t("Other cards")}</h2>}
                  <TodoCard card={card} />
                </Fragment>
              ))}
            </div>
          )
          : <section className="panel empty"><p>{cards.length ? t("No cards match the search.") : t("No cards yet. Create a note or checklist.")}</p></section>}
      </div>
    </>
  );
}
