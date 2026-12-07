// Organization menu, its management shortcut and the browser access button.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function OrganizationSwitcher() {
  const app = useApp(), { state } = app, { t, fill } = useText(), collapsed = app.sidebar.sidebarCollapsed;
  const active = state.organizations.find(organization => organization.id === state.activeOrganizationId);
  const browserLabel = t(app.browserMode() ? "Open in new tab" : "Open in browser");
  return (
    <div className="organization-switcher">
      <span className="organization-icon" aria-hidden="true"><Icon name="building" /></span>
      <label htmlFor="organization-select">{t("Organization")}</label>
      <select id="organization-select" value={state.activeOrganizationId ?? ''} disabled={state.organizationBusy} title={collapsed ? fill("Organization: {0}", active?.name ?? '') : undefined} onChange={app.organizationManager.switchOrganization}>
        {state.organizations.map(organization => <option key={organization.id} value={organization.id}>{organization.name}</option>)}
      </select>
      <button id="manage-organizations" className="button small" onClick={app.organizationManager.manageOrganizations}>{t("Manage organizations")}</button>
      <button id="open-browser" className="button small" disabled={!state.browserUrl} title={collapsed ? browserLabel : undefined} onClick={app.toolbar.openBrowser}>
        <Icon name="globe" /><span className="nav-label">{browserLabel}</span>
      </button>
    </div>
  );
}
