// Themes panel: gallery search and theme creation; ThemeSettings draws the gallery and the editor.
import { useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function ThemesPanel() {
  const { state, settingsView } = useApp(), { t } = useText();
  // The search box keeps what is typed; creating a theme clears it in place.
  const [query] = useState(() => state.themeQuery);
  return (
    <section className="panel settings-section" id="themes-panel">
      <div className="themes-heading">
        <div><h2>{t("Themes & atmosphere")}</h2><p className="section-description">{t("Choose a palette or create your own.")}</p></div>
        <button className="button" id="add-theme" onClick={settingsView.addTheme}><Icon name="plus" />{t("Create theme")}</button>
      </div>
      <div className="themes-layout">
        <div className="theme-browser">
          <div className="theme-toolbar">
            <label className="theme-search"><span aria-hidden="true"><Icon name="search" /></span><input type="search" id="theme-search" placeholder={t("Search themes…")} aria-label={t("Search themes")} autoComplete="off" spellCheck="false" defaultValue={query} onInput={settingsView.searchThemes} /></label>
            <span className="theme-count" id="theme-count" aria-live="polite" />
          </div>
          <div className="theme-gallery" id="theme-list" />
        </div>
        <div className="theme-editor-panel" id="theme-editor" />
      </div>
    </section>
  );
}
