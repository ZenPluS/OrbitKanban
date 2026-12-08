// Organizations panel: creation form with its logo and theme preview, and deletion of the open organization.
import { Checkbox, Select } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { DangerButton } from '../kit/DangerButton.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { FileButton } from '../kit/FileButton.jsx';
import { TextInput } from '../kit/TextInput.jsx';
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
            <FieldBox label={t("Organization name")}><TextInput name="name" required maxLength={100} autoComplete="off" /></FieldBox>
            <FieldBox label={t("Interface language")}><Select name="language" defaultValue={initial.selected}><LanguageOptions options={initial} /></Select></FieldBox>
            <label className="field full checkbox-field demo-field"><Checkbox name="demo" /><span>{t("Include demo data")}<small>{t("Biweekly milestones from January 2026 to January 2029 with sample tasks, issues, notes and hidden rows.")}</small></span></label>
            <FieldBox className="full logo-field" label={t("New organization logo")} labelId="create-logo-label" controlId="create-logo-file-button" hint={t("Choose a logo during creation: it will be stored with the organization and automatically generate its theme.")}>
              <div className="logo-field-actions">
                <FileButton id="create-logo-file" accept={LOGO_TYPES} disabled={creation.busy} labelId="create-logo-label" icon={<Icon name="import" />} onChange={organizationManager.chooseCreationLogo}>{t("Choose image…")}</FileButton>
                <BarButton id="clear-create-logo" appearance="subtle" onClick={organizationManager.clearCreationLogo}>{t("Remove logo")}</BarButton>
              </div>
              <div id="create-logo-preview">{creation.logo && <><img src={creation.logo} alt={t("New organization logo")} /><div className="theme-swatches">{themes.themeFields.map(([key, label]) => <i key={key} style={{ background: creation.palette[key] }} title={`${t(label)}: ${creation.palette[key]}`} />)}</div></>}</div>
              <output id="create-logo-result" aria-live="polite">{creation.result}</output>
            </FieldBox>
          </div>
          <div className="organization-actions"><BarButton type="submit" appearance="primary" disabled={creation.busy}>{t("Create organization")}</BarButton></div>
        </form>
      </details>
      <DangerButton id="delete-organization" disabled={state.organizations.length === 1} onClick={settingsView.deleteOrganization}>{t("Delete organization")}</DangerButton>
    </section>
  );
}
