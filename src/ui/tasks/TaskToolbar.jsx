// Search, filters, saved views and column tools above the task table.
import { useLayoutEffect, useRef } from 'react';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { Options } from '../kit/Options.jsx';

const HIGHLIGHT_FILTERS = [['', "All highlights"], ['__any', "Highlighted only"], ['__none', "Not highlighted"]];

// Every release date gets a ready-made view in the menu, upcoming ones first.
function ReleaseOptions() {
  const app = useApp(), { t } = useText(), groups = app.savedViews.releaseViewGroups(), { RELEASE_VIEW } = app.savedViews;
  const option = (date, label, count) => <option key={date} value={RELEASE_VIEW + date}>{`${label} (${count})`}</option>;
  const upcoming = [...groups.upcoming.map(date => option(date, `◷ ${app.presenter.formatDate(date)}`, groups.counts.get(date))), ...(groups.unassigned ? [option('', `◌ ${t("Unassigned")}`, groups.unassigned)] : [])];
  const past = groups.past.map(date => option(date, `◷ ${app.presenter.formatDate(date)}`, groups.counts.get(date)));
  return (
    <>
      {upcoming.length > 0 && <optgroup label={t("Upcoming releases")}>{upcoming}</optgroup>}
      {past.length > 0 && <optgroup label={t("Past releases")}>{past}</optgroup>}
    </>
  );
}

export function TaskToolbar() {
  const app = useApp(), { t } = useText(), { state } = app, settings = state.data.settings;
  const search = useRef(null), status = useRef(null), highlight = useRef(null), hidden = useRef(null), duplicates = useRef(null), view = useRef(null);
  const savedViews = settings.savedViews || [], hiddenCount = state.data.tasks.filter(task => task.hidden).length, duplicateCount = app.taskFilter.duplicatesOf().tasks.size;
  const duplicateColumns = ['incident', 'code'].every(id => app.hasColumn(id) && app.hasColumn(id, 'issues'));
  // The controls keep what the user typed or picked; a redraw only brings them back to the state when it changed elsewhere.
  useLayoutEffect(() => {
    if (search.current.value !== state.search) search.current.value = state.search;
    for (const [select, value] of [[status.current, state.statusFilter], [highlight.current, state.highlightFilter], [view.current, state.activeSavedViewId]]) {
      if (!select) continue;
      select.value = value;
      if (select.selectedIndex < 0) select.selectedIndex = 0;
    }
    hidden.current.checked = state.showHidden;
    duplicates.current.checked = state.duplicatesOnly;
  });
  const filter = (key, read) => event => {
    state[key] = read(event.target);
    app.savedViews.clearActiveSavedView();
    app.taskRows.drawTaskRows();
  };
  const openView = app.notifier.action(async event => {
    const id = event.target.value;
    if (!id) return;
    if ((state.data.settings.savedViews || []).some(saved => saved.id === id) || !id.startsWith(app.savedViews.RELEASE_VIEW)) await app.savedViews.applySavedView(id);
    else app.savedViews.applyReleaseView(id);
  });
  return (
    <div className="table-toolbar">
      <div className="search-wrap">
        <span><Icon name="search" /></span>
        <input id="search" aria-label={t("Search tasks")} placeholder={t("Search code, description, incident…")} defaultValue={state.search} ref={search} onInput={filter('search', input => input.value)} />
      </div>
      <div className="filters">
        {app.hasColumn('status') && (
          <select id="status-filter" aria-label={t("Filter status")} defaultValue={state.statusFilter || undefined} ref={status} onChange={filter('statusFilter', select => select.value)}>
            <Options items={settings.statuses} all="All statuses" />
          </select>
        )}
        {app.hasColumn('highlight') && (
          <select id="highlight-filter" aria-label={t("Filter by highlight")} defaultValue={state.highlightFilter} ref={highlight} onChange={filter('highlightFilter', select => select.value)}>
            {HIGHLIGHT_FILTERS.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
            {app.presenter.highlightsOf().map(h => <option key={h.id} value={h.id}>{`● ${h.name}`}</option>)}
          </select>
        )}
        <label className="toggle-label">
          <input id="show-hidden" type="checkbox" defaultChecked={state.showHidden} ref={hidden} onChange={filter('showHidden', box => box.checked)} />{t(" Hidden ")}<span className="tiny-count">{hiddenCount}</span>
        </label>
        <label className={classes('toggle-label duplicate-toggle', duplicateCount > 0 && 'has-duplicates')} title={t("Show only tasks whose incident is also linked to other tasks, hidden ones included")} hidden={!duplicateColumns}>
          <input id="duplicates-only" type="checkbox" defaultChecked={state.duplicatesOnly} disabled={!duplicateCount} ref={duplicates} onChange={filter('duplicatesOnly', box => box.checked)} />{t(" Duplicates ")}<span className="tiny-count">{duplicateCount}</span>
        </label>
        <div className="saved-view-tools">
          <select id="saved-view-select" aria-label={t("Load a saved view")} defaultValue={state.activeSavedViewId || undefined} ref={view} onChange={openView}>
            <option value="">{t("Choose a view…")}</option>
            {savedViews.length > 0 && <optgroup label={t("Saved views")}>{savedViews.map(saved => <option key={saved.id} value={saved.id}>{saved.name}</option>)}</optgroup>}
            <ReleaseOptions />
          </select>
          <button type="button" className="button subtle" id="saved-view-manage" aria-haspopup="dialog" onClick={() => app.savedViews.openSavedViews()}>{t("Views")}</button>
        </div>
        <button className="button subtle" id="columns-button" aria-haspopup="dialog" title={t("Choose which columns to show and in what order")} onClick={() => app.columnEditor.columnsDialog()}><Icon name="columns" />{t("Columns")}</button>
        {app.hasColumn('releaseDate') && <button className="button subtle" id="reset-sort" title={t("Reset to ascending release date")} onClick={() => app.taskList.resetSort()}><Icon name="sort" />{t("Release")}</button>}
      </div>
    </div>
  );
}
