// Navigation panel: sidebar position, then the sections of the sidebar with their names, saved views and order, and the form that adds one.
import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { NavigationSections } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { DragHandle } from '../kit/DragHandle.jsx';

const ROW_TEXT = { views: "All views", groups: "All groups", todos: "All cards" };

function ViewOptions({ views }) {
  const { t } = useText();
  return <><option value="">{t("All tasks")}</option>{views.map(view => <option key={view.id} value={view.id}>{view.name}</option>)}</>;
}

export function NavigationPanel() {
  const app = useApp(), { state, navigationSettings, settings } = app, { t, term, fill } = useText();
  useRegion('settings-navigation');
  const list = state.settingsDraft.navigation, views = state.settingsDraft.savedViews || [];
  const listRef = useRef(null), formRef = useRef(null);
  // The type chosen in the add form decides whether a saved view can be chosen and which name is suggested.
  const [type, setType] = useState(NavigationSections.TYPES[0]);
  const filterable = NavigationSections.FILTERABLE.includes(type), full = list.length >= NavigationSections.LIMIT;
  const typeName = value => term(NavigationSections.DEFAULT_NAMES[value]);
  const changed = () => { navigationSettings.drawNavigation(); settings.refreshSettingsState(); };
  useLayoutEffect(() => {
    app.sortable.sortable(listRef.current, '.section-row', (from, to) => { list.splice(to, 0, ...list.splice(from, 1)); changed(); });
  });
  // Like the other labels of the row, the reorder and remove labels follow a new name at the next redraw.
  const rename = (section, event) => { section.name = event.target.value; settings.refreshSettingsState(); };
  const chooseView = (section, event) => {
    if (event.target.value) section.viewId = event.target.value; else delete section.viewId;
    settings.refreshSettingsState();
  };
  const move = (id, offset) => {
    const index = list.findIndex(section => section.id === id), target = index + offset;
    if (index < 0 || target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    changed();
    listRef.current.querySelector(`[data-section-move="${CSS.escape(id)}:${offset}"]:not(:disabled)`)?.focus();
  };
  const remove = id => {
    if (list.length === 1) return;
    list.splice(list.findIndex(section => section.id === id), 1);
    changed();
  };
  const position = event => { state.settingsDraft.sidebarPosition = event.target.value; settings.refreshSettingsState(); };
  const chooseType = event => {
    const value = event.target.value;
    if (!NavigationSections.FILTERABLE.includes(value)) formRef.current.elements.viewId.value = '';
    flushSync(() => setType(value));
  };
  const add = event => {
    event.preventDefault();
    if (list.length >= NavigationSections.LIMIT) { app.notifier.notify("You can have up to 12 navigation sections.", true); return; }
    const form = formRef.current, chosen = form.elements.type.value, view = form.elements.viewId.value;
    const name = form.elements.name.value.trim() || NavigationSections.defaultName(chosen, app.currentLanguage());
    const section = { id: app.uid(), type: chosen, name };
    if (NavigationSections.FILTERABLE.includes(chosen) && view) section.viewId = view;
    list.push(section);
    form.reset();
    form.elements.viewId.value = '';
    flushSync(() => setType(form.elements.type.value));
    navigationSettings.drawNavigation();
    settings.refreshSettingsState();
    app.sortable.announceOrder(listRef.current, fill("Section “{0}” added.", name));
    listRef.current.querySelector(`[data-section-name="${CSS.escape(section.id)}"]`)?.focus();
  };
  return (
    <section className="panel settings-section full" id="navigation-panel">
      <h2>{t("Navigation")}</h2>
      <p className="section-description">{t("Choose the sections of the sidebar, their names and their order. Guide and Settings always stay at the bottom.")}</p>
      <div className="form-grid">
        <label className="field">{t("Sidebar position")}
          <select id="sidebar-position" defaultValue={state.settingsDraft.sidebarPosition ?? 'left'} onChange={position}><option value="left">{t("Left")}</option><option value="right">{t("Right")}</option></select>
          <small>{t("Saved for this organization and applied when you save settings.")}</small>
        </label>
      </div>
      <div className="section-list" id="section-list" ref={listRef}>
        {list.map((section, index) => {
          const name = typeName(section.type);
          return (
            <div className="option-row section-row" data-section-row={section.id} key={section.id}>
              <DragHandle name={section.name} />
              <span className="order-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="section-type" title={name}><span className="section-type-icon" aria-hidden="true"><Icon name={app.sections.iconName(section.type)} /></span><span className="section-type-name">{name}</span></span>
              <input className="option-name" aria-label={t("Section name")} maxLength={60} required data-section-name={section.id} defaultValue={section.name} onInput={event => rename(section, event)} />
              {NavigationSections.FILTERABLE.includes(section.type)
                ? <select className="section-view" data-section-view={section.id} aria-label={fill("Saved view of {0}", section.name)} defaultValue={section.viewId} onChange={event => chooseView(section, event)}><ViewOptions views={views} /></select>
                : <span className="section-view muted">{t(ROW_TEXT[section.type] || "Every association")}</span>}
              <button type="button" className="icon-button" data-section-move={`${section.id}:-1`} disabled={index === 0} title={t("Move up")} onClick={() => move(section.id, -1)}><Icon name="arrow-up" /></button>
              <button type="button" className="icon-button" data-section-move={`${section.id}:1`} disabled={index === list.length - 1} title={t("Move down")} onClick={() => move(section.id, 1)}><Icon name="arrow-down" /></button>
              <button type="button" className="icon-button delete-option" data-section-remove={section.id} disabled={list.length === 1} title={t("Remove section")} aria-label={fill("Remove section {0}", section.name)} onClick={() => remove(section.id)}><Icon name="close" /></button>
            </div>
          );
        })}
      </div>
      <form id="add-section" className="section-add" ref={formRef} onSubmit={add}>
        <h3>{t("New section")}</h3>
        <div className="section-add-fields">
          <label className="field">{t("Section type")}<select name="type" id="new-section-type" onChange={chooseType}>{NavigationSections.TYPES.map(value => <option key={value} value={value}>{typeName(value)}</option>)}</select></label>
          <label className="field">{t("Section name")}<input name="name" id="new-section-name" maxLength={60} autoComplete="off" placeholder={NavigationSections.defaultName(type, app.currentLanguage())} /></label>
          <label className="field">{t("Saved view")}<select name="viewId" id="new-section-view" disabled={!filterable}><ViewOptions views={views} /></select></label>
          <button type="submit" className="button" id="add-section-button" disabled={full} title={full ? t("You can have up to 12 navigation sections.") : ''}><Icon name="plus" />{t("Add section")}</button>
        </div>
        <small className="muted">{t("A saved view limits the tasks a list, milestone or kanban section shows. Leave the name empty to use the name of the view type.")}</small>
      </form>
      <p className="muted">{t("Removing a section never deletes tasks or issues: you can add it again at any time. The first section opens when the app starts.")}</p>
    </section>
  );
}
