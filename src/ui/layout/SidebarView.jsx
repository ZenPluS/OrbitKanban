// Sidebar: brand, organization switcher, sections, guide and settings buttons, storage card and edition.
import { Common } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { OrganizationSwitcher } from '../organizations/OrganizationSwitcher.jsx';
import { NavigationList } from './NavigationList.jsx';

export function SidebarView() {
  const app = useApp(), { state } = app, { t, term } = useText();
  useRegion('chrome');
  const brand = app.logoPainter.brand, settingsLabel = t("Settings");
  return (
    <aside className="sidebar" id="sidebar">
      <div className="brand">
        <div className="brand-icon has-logo"><img src={brand.source} alt={brand.alt} /></div>
        <div><strong id="brand-name">{Common.APP_NAME}</strong><small>{t("YOUR PERSONAL WORKSPACE")}</small></div>
      </div>
      <OrganizationSwitcher />
      <div className="workspace-label">{t("WORKSPACE ")}<span>{t("LOCAL")}</span></div>
      <nav id="navigation" aria-label={t("Main views")}>{state.data && <NavigationList />}</nav>
      <div className="sidebar-bottom">
        <button id="guide-button" className={state.view === 5 ? 'nav-button active' : 'nav-button'} title={term("Open the guide (F1)")} aria-keyshortcuts="F1" onClick={() => app.guide.openGuide()}>
          <span className="nav-icon"><Icon name="book" /></span><span className="nav-label">{term("Guide")}</span>
        </button>
        <button id="settings-button" className={state.view === 4 ? 'nav-button active' : 'nav-button'} title={app.sidebar.sidebarCollapsed ? settingsLabel : undefined} onClick={app.toolbar.openSettings}>
          <span className="nav-icon"><Icon name="settings" /></span><span className="nav-label">{settingsLabel}</span>
        </button>
        <div className="local-card"><span className="connection-dot" /><div><strong>{t("Only on your device")}</strong><small>{t("Your data. Always with you.")}</small></div></div>
        <div className="version">{`${app.browserMode() ? 'BROWSER' : 'PORTABLE'} EDITION `}<span id="app-version">{state.appVersion ? `v${state.appVersion}` : ''}</span></div>
      </div>
    </aside>
  );
}
