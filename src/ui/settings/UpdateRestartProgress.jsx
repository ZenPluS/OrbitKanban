// Modal content shown while a verified update is being installed: it cannot be dismissed and stays until the app restarts.
import { ProgressBar } from '@fluentui/react-components';
import { useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function UpdateRestartProgress() {
  const { t } = useText();
  return (
    <section id="update-restart-progress" role="status" aria-live="polite" aria-busy="true">
      <div className="update-restart-icon"><Icon name="reset" /></div>
      <h2>{t("Preparing your update…")}</h2>
      <p>{t("Verifying the download and backing up your workspace. Keep this window open.")}</p>
      <ProgressBar aria-label={t("Update installation progress")} thickness="large" />
      <p className="muted">{t("A themed progress window will stay visible until the app is ready again.")}</p>
    </section>
  );
}
