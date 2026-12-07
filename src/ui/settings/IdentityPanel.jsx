// Identity panel: organization name, hours per effort day and the logo that LogoSettings previews and crops.
import { useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';

const LOGO_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/bmp';

export function IdentityPanel() {
  const { state, logo, settingsView } = useApp(), { t } = useText();
  // Typed values and the crop options belong to the form until the next full redraw.
  const [initial] = useState(() => {
    const organization = state.organizations.find(o => o.id === state.activeOrganizationId);
    return { name: organization.name, hours: String(state.data.settings.hoursPerDay), shapes: { __html: logo.shapeOptions() } };
  });
  return (
    <section className="panel settings-section" id="identity-panel">
      <h2>{t("Identity")}</h2>
      <p className="section-description">{t("Make this space truly yours.")}</p>
      <div className="form-grid">
        <label className="field full">{t("Organization name")}<input id="organization-name" maxLength={100} required defaultValue={initial.name} /></label>
        <label className="field">{t("Hours per effort day")}<input id="hours-per-day" type="number" min="0.01" max="24" step="0.01" defaultValue={initial.hours} /><small>{t("Changes the display in days. Previously recorded hours stay the same.")}</small></label>
        <div className="full logo-settings">
          <h3>{t("Organization logo")}</h3>
          <div id="logo-preview" />
          <label className="field">{t("Upload logo and generate theme")}<input id="logo-file" type="file" accept={LOGO_TYPES} onChange={settingsView.loadLogo} /></label>
          <label className="field">{t("Logo crop")}<select id="logo-shape" dangerouslySetInnerHTML={initial.shapes} /><small>{t("Shapes crop the center of the image. The original is kept so you can change or remove the crop.")}</small></label>
          <p className="muted">{t("The logo and theme belong only to this organization and travel with the archive.")}</p>
          <p className="muted">{t("The saved crop is also used on the startup screen.")}</p>
          <button className="button small" id="remove-logo" type="button" onClick={settingsView.removeLogo}>{t("Remove logo")}</button>
          <output id="logo-result" aria-live="polite" />
        </div>
      </div>
    </section>
  );
}
