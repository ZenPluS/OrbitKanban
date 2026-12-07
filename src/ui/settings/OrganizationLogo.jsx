// Logo of the organization in the settings draft: preview, upload, crop shape and removal, with the state LogoSettings keeps.
import { LogoCrop } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';

const LOGO_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/bmp';

export function OrganizationLogo() {
  const { state, logo, settingsView } = useApp(), { t } = useText(), draft = state.settingsDraft, status = logo.status();
  useRegion('settings-logo');
  return (
    <div className="full logo-settings">
      <h3>{t("Organization logo")}</h3>
      <div id="logo-preview">{draft.logo ? <img src={draft.logo} alt={t("Organization logo")} /> : <span className="muted">{t("No logo")}</span>}</div>
      <label className="field">{t("Upload logo and generate theme")}<input id="logo-file" type="file" accept={LOGO_TYPES} disabled={status.busy} onChange={settingsView.loadLogo} /></label>
      <label className="field">{t("Logo crop")}
        <select id="logo-shape" value={status.pending ?? draft.logoShape ?? 'none'} disabled={!draft.logo || status.busy} onChange={logo.changeShape}>
          {LogoCrop.shapes.map(shape => <option key={shape.id} value={shape.id}>{t(shape.name)}</option>)}
        </select>
        <small>{t("Shapes crop the center of the image. The original is kept so you can change or remove the crop.")}</small>
      </label>
      <p className="muted">{t("The logo and theme belong only to this organization and travel with the archive.")}</p>
      <p className="muted">{t("The saved crop is also used on the startup screen.")}</p>
      <button className="button small" id="remove-logo" type="button" disabled={status.busy} onClick={settingsView.removeLogo}>{t("Remove logo")}</button>
      <output id="logo-result" aria-live="polite">{status.result}</output>
    </div>
  );
}
