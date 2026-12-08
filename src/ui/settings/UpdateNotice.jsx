// Notice of a detected app update above the views, until it is dismissed for that version.
import { Button } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const MESSAGES = {
  ready: "Update verified and ready to install.",
  downloading: "Downloading update…",
  error: "Update failed. Open App & updates for details."
};

export function UpdateNotice() {
  const app = useApp(), { state, updates } = app, { t, fill } = useText(), { version, phase } = state.updateState;
  useRegion('chrome');
  const hidden = !updates.updateAvailable() || state.dismissedUpdateVersions.has(version);
  return (
    <section id="update-notice" hidden={hidden} aria-label={t("App update")}>
      <span className="update-notice-icon" aria-hidden="true"><Icon name="reset" /></span>
      <div className="update-notice-copy" role="status" aria-live="polite">
        <strong id="update-notice-title">{fill("Update available: v{0}", version)}</strong>
        <span id="update-notice-message">{t(MESSAGES[phase] || "Open App & updates to download it. Installation always requires your confirmation.")}</span>
      </div>
      <Button appearance="primary" id="update-notice-open" onClick={updates.openUpdates}>{t("View update")}</Button>
      <Button appearance="subtle" id="update-notice-dismiss" aria-label={t("Dismiss update notification")} title={t("Dismiss update notification")} icon={<Icon name="close" />} onClick={updates.dismissUpdate} />
    </section>
  );
}
