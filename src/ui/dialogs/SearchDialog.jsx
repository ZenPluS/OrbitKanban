// Global search dialog: a search field and the matching groups, tasks and issues, opened with Enter or a click.
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function SearchDialog({ initial }) {
  const app = useApp(), { t } = useText(), [query, setQuery] = useState(initial), input = useRef(null), list = useRef(null);
  // The field is uncontrolled like the legacy one, which had no value attribute.
  useLayoutEffect(() => { input.current.value = initial; }, []);
  // Redraws of the whole view keep the results until the query or the workspace data change.
  const results = useMemo(() => app.globalSearch.globalSearchResults(query), [query, app.state.data]);
  const choose = app.notifier.action(event => {
    const button = event.target.closest('[data-global-kind]');
    if (button) return app.globalSearch.openResult(button.dataset.globalKind, button.dataset.globalId);
  });
  const keyDown = event => {
    if (event.key === 'Enter') { event.preventDefault(); list.current.querySelector('[data-first-result]')?.click(); }
  };
  return (
    <>
      <div className="modal-heading"><div><div className="eyebrow">{t("GLOBAL SEARCH")}</div><h2>{t("Search OrbitKanban")}</h2></div><button type="button" className="icon-button" data-close="" aria-label={t("Close")}><Icon name="close" /></button></div>
      <label className="global-search-field">
        <span aria-hidden="true"><Icon name="search" /></span>
        <input id="global-search-input" type="search" autoComplete="off" placeholder={t("Code, incident, problem, release date…")} aria-label={t("Search tasks and issues")} ref={input} onInput={event => flushSync(() => setQuery(event.target.value))} onKeyDown={keyDown} />
        <kbd>Esc</kbd>
      </label>
      <div className="global-search-results" id="global-search-results" role="listbox" aria-label={t("Search results")} ref={list} onClick={choose}>
        {results.length ? results.map((item, index) => (
          <button key={`${item.kind}:${item.id}`} type="button" className="global-search-result" role="option" aria-selected="false" data-global-kind={item.kind} data-global-id={item.id} data-first-result={index === 0 ? '' : undefined}>
            <strong>{item.title}</strong><span className="global-search-kind">{t({ task: "Tasks", group: "Group" }[item.kind] || 'Issue')}</span><small>{[item.detail, item.subtitle].filter(Boolean).join(' · ')}</small>
          </button>
        )) : <p className="backup-empty">{query.trim() ? t("No results.") : t("Search codes, incidents, problems or release dates.")}</p>}
      </div>
    </>
  );
}
