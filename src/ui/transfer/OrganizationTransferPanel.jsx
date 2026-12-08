// Settings section that exports the organization in separate files and imports them back.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';

export function OrganizationTransferPanel() {
  const app = useApp(), { state, transfer, plural } = app, { t, fill } = useText();
  useRegion('settings-transfer');
  const settings = state.data.settings, activeTheme = settings.themes.find(theme => theme.id === settings.themeId);
  const details = {
    themes: `${plural(settings.themes.length, 'theme')} · ${fill("active: {0}", activeTheme.name)}`,
    settings: `${plural(settings.statuses.length, 'status')} · ${plural(settings.urgencies.length, 'urgency')} · ${plural((settings.highlights || []).length, 'highlighter')} · ${(settings.tags || []).length} ${t('Tags')} · ${t(settings.logo ? "language, tabs, columns, text sizes and logo" : "language, tabs, columns and text sizes")}`,
    data: `${plural(state.data.tasks.length, "tasks")} · ${plural(state.data.issues.length, 'issue')}`,
    organization: t("Themes, settings and data in a single file")
  };
  return (
    <section className="panel settings-section full" id="transfer-panel">
      <div className="storage-heading">
        <div><h2>{t("Export and import organization")}</h2><p className="section-description">{t("Save this organization’s themes, settings and data as separate files, to share them or import them again here or into another copy of OrbitKanban.")}</p></div>
        <span className="readonly-badge">{t("JSON FILES")}</span>
      </div>
      <div className="transfer-grid">{transfer.exportKinds.map(([kind, icon, label]) => (
        <button key={kind} type="button" className="transfer-card" data-export-kind={kind} onClick={() => transfer.exportOrganization(kind)}>
          <span className="transfer-icon" aria-hidden="true"><Icon name={icon} /></span>
          <span className="transfer-text"><strong>{t(label)}</strong><small>{details[kind]}</small></span>
        </button>
      ))}</div>
      <div className="storage-actions">
        <BarButton appearance="primary" id="import-organization" icon={<Icon name="import" />} onClick={transfer.chooseImportFile}>{t("Import from file")}…</BarButton>
        <input type="file" id="organization-file" accept=".json,application/json" hidden onChange={transfer.readImportFile} />
        <span className="transfer-hint">{t("Choose a file exported by OrbitKanban: before applying it you can decide which parts to import and where.")}</span>
      </div>
    </section>
  );
}
