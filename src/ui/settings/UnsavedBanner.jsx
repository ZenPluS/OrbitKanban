// Banner of unsaved settings, with links to the changed sections and the discard and save actions.
import { Fragment } from 'react';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function UnsavedBanner() {
  const app = useApp(), { state, settings, settingsView } = app, { t } = useText();
  useRegion('settings');
  const tabs = settings.allSettingsTabs(), dirty = (state.settingsDirty?.tabs || []).map(id => tabs.find(tab => tab.id === id)).filter(Boolean);
  return (
    <div className="unsaved-banner" id="unsaved-banner" role="status" aria-live="polite" hidden={!state.settingsDirty?.changed}>
      <span className="unsaved-icon" aria-hidden="true"><Icon name="warning" /></span>
      <div className="unsaved-text">
        <strong>{t("You have unsaved settings.")}</strong>{t(" Changes, including the previewed theme and text sizes, take effect only when you save. If you leave without saving, the previous configuration remains.")}
        <span className="unsaved-where" id="unsaved-where">
          {dirty.length > 0 && <>{t("Changed sections:")}{' '}</>}
          {dirty.map((tab, index) => (
            <Fragment key={tab.id}>{index > 0 && ', '}<button type="button" className="unsaved-link" data-goto-settings-tab={tab.id}>{tab.custom ? tab.label : t(tab.label)}</button></Fragment>
          ))}
        </span>
      </div>
      <div className="unsaved-actions">
        <button type="button" className="button small" id="discard-settings" onClick={settingsView.discard}>{t("Discard changes")}</button>
        <button type="button" className="button primary small" id="save-settings-inline" onClick={settingsView.save}>{t("Save")}</button>
      </div>
    </div>
  );
}
