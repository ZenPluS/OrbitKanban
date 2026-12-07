// Organizations panel: creation form with its logo and theme preview, and deletion of the open organization.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { LanguageOptions } from './LanguageOptions.jsx';

const LOGO_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/bmp';

export function OrganizationsPanel() {
  const { state, languages, organizationManager, themes, settingsView } = useApp(), { t } = useText(), creation = organizationManager.creation();
  useRegion('settings-organizations');
  // The languages installed when the page was drawn: repository operations only update the interface language selector.
  const { initial } = languages.selection();
  return (
    <section className="panel settings-section full" id="organizations-panel">
      <h2>{t("Organizations")}</h2>
      <p className="section-description">{t("Data and settings are isolated per organization. Your selection is saved automatically.")}</p>
      <details id="create-organization-section">
        <summary>{t("New organization")}</summary>
        <form id="create-organization" onSubmit={organizationManager.createOrganization}>
          <div className="form-grid">
            <label className="field">{t("Organization name")}<input name="name" required maxLength={100} /></label>
            <label className="field">{t("Interface language")}<select name="language" defaultValue={initial.selected}><LanguageOptions options={initial} /></select></label>
            <label className="field full checkbox-field demo-field"><input type="checkbox" name="demo" /><span>{t("Include demo data")}<small>{t("Biweekly milestones from January 2026 to January 2029 with sample tasks, issues, notes and hidden rows.")}</small></span></label>
            <div className="field full">
              <label htmlFor="create-logo-file">{t("New organization logo")}</label>
              <input id="create-logo-file" type="file" accept={LOGO_TYPES} disabled={creation.busy} onChange={organizationManager.chooseCreationLogo} />
              <small>{t("Choose a logo during creation: it will be stored with the organization and automatically generate its theme.")}</small>
              <div id="create-logo-preview">{creation.logo && <><img src={creation.logo} alt={t("New organization logo")} /><div className="theme-swatches">{themes.themeFields.map(([key, label]) => <i key={key} style={{ background: creation.palette[key] }} title={`${t(label)}: ${creation.palette[key]}`} />)}</div></>}</div>
              <output id="create-logo-result" aria-live="polite">{creation.result}</output>
              <button type="button" className="button small" id="clear-create-logo" onClick={organizationManager.clearCreationLogo}>{t("Remove logo")}</button>
            </div>
          </div>
          <div className="organization-actions"><button className="button primary" type="submit" disabled={creation.busy}>{t("Create organization")}</button></div>
        </form>
      </details>
      <button className="button danger small" id="delete-organization" disabled={state.organizations.length === 1} onClick={settingsView.deleteOrganization}>{t("Delete organization")}</button>
    </section>
  );
}
