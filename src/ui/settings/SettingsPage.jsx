// Settings page: drawn again from scratch with every new draft; the sections are shown one at a time from the side menu.
import { Common } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { PageHeading } from '../kit/PageHeading.jsx';
import { SettingsNav } from './SettingsNav.jsx';
import { UnsavedBanner } from './UnsavedBanner.jsx';
import { LegacySection } from './LegacySection.jsx';
import { OrganizationsPanel } from './OrganizationsPanel.jsx';
import { IdentityPanel } from './IdentityPanel.jsx';
import { NavigationPanel } from './NavigationPanel.jsx';
import { LanguagesPanel } from './LanguagesPanel.jsx';
import { ThemesPanel } from './ThemesPanel.jsx';
import { ListColumnsPanel } from './ListColumnsPanel.jsx';
import { BrowserPanel } from './BrowserPanel.jsx';
import { StoragePanel } from './StoragePanel.jsx';
import { UpdatesPanel } from './UpdatesPanel.jsx';
import { AppearancePanel } from './AppearancePanel.jsx';
import { FontSizePanel } from './FontSizePanel.jsx';
import { OrganizationTransferPanel } from '../transfer/OrganizationTransferPanel.jsx';

export function SettingsPage() {
  const { settingsView } = useApp();
  // A redraw started while the theme of a new draw is applied waits for that draw's sections.
  return settingsView.sections && <SettingsContent key={settingsView.generation} />;
}

function SettingsContent() {
  const { state, settings, settingsView } = useApp(), { t } = useText(), { sections } = settingsView;
  const organization = state.organizations.find(o => o.id === state.activeOrganizationId);
  // Tabs, change links and the buttons that panels draw as markup all open their section from here.
  const openTab = event => {
    const target = event.target.closest('[data-settings-tab],[data-goto-settings-tab]');
    if (!target) return;
    const id = target.dataset.settingsTab || target.dataset.gotoSettingsTab;
    settings.showSettingsTab(id, true);
    if (target.dataset.gotoSettingsTab) document.getElementById(`settings-tab-${id}`)?.focus();
  };
  return (
    <div id="settings-page" onClick={openTab}>
      <PageHeading title={t("Settings")} subtitle="Names, workflows and colors. Configure your workspace and take it anywhere.">
        <button className="button primary" id="save-settings" onClick={settingsView.save}>{t("Save settings")}</button>
      </PageHeading>
      <UnsavedBanner />
      <div className="info-banner"><strong>{Common.APP_NAME}</strong>{t(" · Organization configuration: ")}<strong>{organization.name}</strong><br />{t("Organization settings apply only to the selected organization. App & updates applies to this portable copy.")}</div>
      <div className="settings-layout">
        <SettingsNav />
        <div className="settings-panels">
          <OrganizationsPanel />
          <IdentityPanel />
          <NavigationPanel />
          <LanguagesPanel />
          <ThemesPanel />
          <FontSizePanel />
          <LegacySection markup={sections.taskLayout} />
          <ListColumnsPanel />
          <LegacySection markup={sections.customColumns} />
          <BrowserPanel />
          <OrganizationTransferPanel />
          <StoragePanel />
          <AppearancePanel />
          <UpdatesPanel />

          <div id="choice-settings-panels" />
        </div>
      </div>
    </div>
  );
}
