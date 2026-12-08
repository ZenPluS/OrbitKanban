// Logo of the organization in the settings draft: preview, upload, crop shape and removal, with the state LogoSettings keeps.
import { Select } from '@fluentui/react-components';
import { LogoCrop } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { FileButton } from '../kit/FileButton.jsx';

const LOGO_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/bmp';

export function OrganizationLogo() {
  const { state, logo, settingsView } = useApp(), { t } = useText(), draft = state.settingsDraft, status = logo.status();
  useRegion('settings-logo');
  return (
    <div className="full logo-settings">
      <h3>{t("Organization logo")}</h3>
      <div id="logo-preview">{draft.logo ? <img src={draft.logo} alt={t("Organization logo")} /> : <span className="muted">{t("No logo")}</span>}</div>
      <FieldBox label={t("Upload logo and generate theme")} labelId="logo-file-label" controlId="logo-file-button">
        <div className="logo-field-actions">
          <FileButton id="logo-file" accept={LOGO_TYPES} disabled={status.busy} labelId="logo-file-label" icon={<Icon name="import" />} onChange={settingsView.loadLogo}>{t("Choose image…")}</FileButton>
          <BarButton id="remove-logo" appearance="subtle" disabled={status.busy} onClick={settingsView.removeLogo}>{t("Remove logo")}</BarButton>
        </div>
      </FieldBox>
      <FieldBox label={t("Logo crop")} controlId="logo-shape" hint={t("Shapes crop the center of the image. The original is kept so you can change or remove the crop.")}>
        <Select id="logo-shape" value={status.pending ?? draft.logoShape ?? 'none'} disabled={!draft.logo || status.busy} onChange={logo.changeShape}>
          {LogoCrop.shapes.map(shape => <option key={shape.id} value={shape.id}>{t(shape.name)}</option>)}
        </Select>
      </FieldBox>
      <p className="muted">{t("The logo and theme belong only to this organization and travel with the archive.")}</p>
      <p className="muted">{t("The saved crop is also used on the startup screen.")}</p>
      <output id="logo-result" aria-live="polite">{status.result}</output>
    </div>
  );
}
