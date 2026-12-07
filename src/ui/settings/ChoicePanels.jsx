// Label settings: one section per choice column (statuses, urgencies, tags, highlights and custom selects) with its labels, colors and order.
import { useMemo } from 'react';
import { ColumnSchema, Limits } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { ColorControl } from '../kit/ColorControl.jsx';
import { DragHandle } from '../kit/DragHandle.jsx';
import { useSortable } from '../columns/useSortable.js';

const limitOf = key => key === 'highlights' ? Limits.HIGHLIGHT_LIMIT : Limits.TAG_LIMIT;

export function ChoicePanels() {
  const app = useApp(), { state } = app, { t } = useText();
  useRegion('settings'); useRegion('settings-options');
  return (
    <div id="choice-settings-panels">
      {app.settings.choiceSettingsTabs().map(tab => {
        const list = app.optionLists.optionCatalog(tab.id);
        const add = () => {
          if (list.length >= limitOf(tab.id)) { app.notifier.notify("Invalid column options.", true); return; }
          let index = 1;
          while (list.some(option => option.name.trim().toLocaleLowerCase() === `${t("Option")} ${index}`.toLocaleLowerCase())) index++;
          const color = app.optionLists.highlightPalette.find(color => !list.some(option => option.color.toLowerCase() === color)) || '#a392ff';
          list.push({ id: crypto.randomUUID(), name: `${t("Option")} ${index}`, color, ...(tab.id === 'statuses' ? { highlight: false } : {}) });
          app.optionLists.drawOptionLists(); app.settings.refreshSettingsState();
        };
        return (
          <section className="panel settings-section" id={tab.panel} key={tab.id} hidden={tab.id !== state.settingsTab}>
            <h2>{tab.label}</h2>
            <p className="section-description">{t("Manage labels, colors and order. Deleted labels are removed from rows when settings are saved; single choices become unassigned.")}</p>
            {tab.field.id === 'status' && tab.field.builtin && <p className="section-description">{t("This order becomes the kanban order. Use the star to highlight tasks with this status.")}</p>}
            <OptionList tab={tab} list={list} />
            <button type="button" className="button" data-add-choice={tab.id} data-add-option={tab.field.builtin ? tab.id : undefined} disabled={list.length >= limitOf(tab.id)} onClick={add}><Icon name="plus" />{t("Add label")}</button>
          </section>
        );
      })}
    </div>
  );
}

// Every change redraws through drawOptionLists, which also closes an open color picker, and flags the unsaved change at once.
function OptionList({ tab, list }) {
  const app = useApp(), { state } = app, { t } = useText(), key = tab.id;
  const changed = () => { app.optionLists.drawOptionLists(); app.settings.refreshSettingsState(); };
  const container = useSortable('.option-row', (from, to) => { list.splice(to, 0, ...list.splice(from, 1)); changed(); });
  // Counted once per saved rows and column (the tab id names it; a column never changes type), not on every keystroke in a name.
  const usage = useMemo(() => {
    const counts = new Map();
    for (const row of state.data[tab.kind]) { const value = ColumnSchema.getValue(row, tab.field); for (const id of new Set(Array.isArray(value) ? value : [value])) counts.set(id, (counts.get(id) || 0) + 1); }
    return counts;
  }, [state.data[tab.kind], tab.id]);
  const move = (index, offset) => { [list[index], list[index + offset]] = [list[index + offset], list[index]]; changed(); };
  const remove = item => { app.optionLists.setOptionCatalog(key, list.filter(option => option !== item)); changed(); };
  const toggleHighlight = item => { item.highlight = !item.highlight; changed(); };
  // Name and color edits only redraw the row texts: the open picker and the typed name stay as they are.
  const rename = (item, value) => { item.name = value; app.view.refresh('settings-options'); app.settings.refreshSettingsState(); };
  const recolor = (item, value) => { item.color = value; app.view.refresh('settings-options'); app.settings.refreshSettingsState(); };
  return (
    <div id={`${key}-list`} ref={container}>
      {list.length ? list.map((item, index) => (
        <div className="option-row" key={item.id}>
          <DragHandle name={item.name} />
          <span className="order-number">{String(index + 1).padStart(2, '0')}</span>
          <ColorControl color={item.color} label={item.name} data-color={`${key}:${item.id}`} onColor={value => recolor(item, value)} />
          <input className="option-name" aria-label={t("Option name")} maxLength="60" data-option-name={`${key}:${item.id}`} defaultValue={item.name} onInput={event => rename(item, event.target.value)} />
          <span className="option-usage" title={t("Rows with this label")}>{usage.get(item.id) || 0}</span>
          {key === 'statuses' && <button className={`icon-button star ${item.highlight ? 'selected' : ''}`} data-highlight={item.id} title={t("Highlight tasks with this status")} aria-pressed={String(item.highlight)} onClick={() => toggleHighlight(item)}><Icon name={item.highlight ? 'star' : 'star-line'} /></button>}
          <button className="icon-button" data-move={`${key}:${item.id}:-1`} disabled={index === 0} title={t("Move up")} onClick={() => move(index, -1)}><Icon name="arrow-up" /></button>
          <button className="icon-button" data-move={`${key}:${item.id}:1`} disabled={index === list.length - 1} title={t("Move down")} onClick={() => move(index, 1)}><Icon name="arrow-down" /></button>
          <button className="icon-button delete-option" data-remove={`${key}:${item.id}`} title={t("Delete option")} onClick={() => remove(item)}><Icon name="close" /></button>
        </div>
      )) : <p className="muted option-empty">{t("No labels. Add one to get started.")}</p>}
    </div>
  );
}
