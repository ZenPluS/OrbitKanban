// Organization menu, its management shortcut and the browser access button, sized by the sidebar's text scale.
import { Button, Select } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { AreaScope } from '../kit/AreaScope.jsx';

export function OrganizationSwitcher() {
  const app = useApp(), { state } = app, { t, fill } = useText(), collapsed = app.sidebar.sidebarCollapsed;
  const active = state.organizations.find(organization => organization.id === state.activeOrganizationId);
  const browserLabel = t(app.browserMode() ? "Open in new tab" : "Open in browser");
  return (
    <AreaScope area="sidebar">
      <div className="organization-switcher">
        <span className="organization-icon" aria-hidden="true"><Icon name="building" /></span>
        <label htmlFor="organization-select">{t("Organization")}</label>
        <Select id="organization-select" className="organization-select" value={state.activeOrganizationId ?? ''} disabled={state.organizationBusy} title={collapsed ? fill("Organization: {0}", active?.name ?? '') : undefined} onChange={app.organizationManager.switchOrganization}>
          {state.organizations.map(organization => <option key={organization.id} value={organization.id}>{organization.name}</option>)}
        </Select>
        <Button size="small" id="manage-organizations" onClick={app.organizationManager.manageOrganizations}>{t("Manage organizations")}</Button>
        <Button size="small" id="open-browser" disabled={!state.browserUrl} title={collapsed ? browserLabel : undefined} icon={<Icon name="globe" />} onClick={app.toolbar.openBrowser}>
          <span className="nav-label">{browserLabel}</span>
        </Button>
      </div>
    </AreaScope>
  );
}
