// Identity panel: organization name, hours per effort day and the logo that OrganizationLogo previews and crops.
import { useState } from 'react';
import { ColumnSchema } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { OrganizationLogo } from './OrganizationLogo.jsx';

export function IdentityPanel() {
  const { state } = useApp(), { t } = useText();
  // Schema changes refresh this region: the effort setting is shown only while a column measures effort.
  useRegion('settings-custom-columns');
  const effort = ['tasks', 'issues'].some(kind => ColumnSchema.schemaOf(state.settingsDraft, kind).some(field => field.type === 'effort'));
  // Typed values belong to the form until the next full redraw.
  const [initial] = useState(() => {
    const organization = state.organizations.find(o => o.id === state.activeOrganizationId);
    return { name: organization.name, hours: String(state.data.settings.hoursPerDay) };
  });
  return (
    <section className="panel settings-section" id="identity-panel">
      <h2>{t("Identity")}</h2>
      <p className="section-description">{t("Make this space truly yours.")}</p>
      <div className="form-grid">
        <label className="field full">{t("Organization name")}<input id="organization-name" maxLength={100} required defaultValue={initial.name} /></label>
        <label className="field" hidden={!effort}>{t("Hours per effort day")}<input id="hours-per-day" type="number" min="0.01" max="24" step="0.01" defaultValue={initial.hours} /><small>{t("Changes the display in days. Previously recorded hours stay the same.")}</small></label>
        <OrganizationLogo />
      </div>
    </section>
  );
}
