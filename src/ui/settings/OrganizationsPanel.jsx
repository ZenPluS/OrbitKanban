// Organizations panel: creation form wired by OrganizationManager and deletion of the open organization.
import { useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';

const LOGO_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/bmp';

export function OrganizationsPanel() {
  const { state, languages, settingsView } = useApp(), { t } = useText();
  // LanguageSettings rewrites the options in place after a language operation.
  const [languageOptions] = useState(() => ({ __html: languages.languageOptions(state.data.settings.language) }));
  return (
    <section className="panel settings-section full" id="organizations-panel">
      <h2>{t("Organizations")}</h2>
      <p className="section-description">{t("Data and settings are isolated per organization. Your selection is saved automatically.")}</p>
      <details id="create-organization-section">
        <summary>{t("New organization")}</summary>
        <form id="create-organization">
          <div className="form-grid">
            <label className="field">{t("Organization name")}<input name="name" required maxLength={100} /></label>
            <label className="field">{t("Interface language")}<select name="language" dangerouslySetInnerHTML={languageOptions} /></label>
            <label className="field full checkbox-field demo-field"><input type="checkbox" name="demo" /><span>{t("Include demo data")}<small>{t("Biweekly milestones from January 2026 to January 2029 with sample tasks, issues, notes and hidden rows.")}</small></span></label>
            <div className="field full">
              <label htmlFor="create-logo-file">{t("New organization logo")}</label>
              <input id="create-logo-file" type="file" accept={LOGO_TYPES} />
              <small>{t("Choose a logo during creation: it will be stored with the organization and automatically generate its theme.")}</small>
              <div id="create-logo-preview" />
              <output id="create-logo-result" aria-live="polite" />
              <button type="button" className="button small" id="clear-create-logo">{t("Remove logo")}</button>
            </div>
          </div>
          <div className="organization-actions"><button className="button primary" type="submit">{t("Create organization")}</button></div>
        </form>
      </details>
      <button className="button danger small" id="delete-organization" disabled={state.organizations.length === 1} onClick={settingsView.deleteOrganization}>{t("Delete organization")}</button>
    </section>
  );
}
