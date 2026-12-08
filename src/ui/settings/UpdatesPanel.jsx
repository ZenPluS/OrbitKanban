// App & updates panel: installed version, update state and actions, startup check and the Windows shortcut.
import { useLayoutEffect, useState } from 'react';
import { Checkbox, ProgressBar } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';

const MESSAGES = {
  idle: "Ready to check for updates.", checking: "Checking GitHub releases…", available: "A new version is available.",
  latest: "You are using the latest version.", downloading: "Downloading update…", ready: "Update verified and ready to install.",
  installing: "The app is restarting to install an update.", error: "Update failed."
};

export function UpdatesPanel() {
  const app = useApp(), { state, updates } = app, { t } = useText(), update = state.updateState, browser = app.browserMode();
  const version = useRegion('settings-updates');
  const supported = !browser && update.supported, busy = ['checking', 'downloading', 'installing'].includes(update.phase);
  const status = !supported ? t(browser ? "Manage updates from the desktop app. Browser tabs reconnect after it restarts." : "Updates can only be installed from the Windows portable app.") :
    `${t(MESSAGES[update.phase] || MESSAGES.idle)}${update.version ? ` v${update.version}` : ''}${update.phase === 'downloading' ? ` (${update.percent}%)` : ''}${update.error ? ` ${t(update.error)}` : ''}`;
  const download = !supported || update.phase !== 'available', install = !supported || update.phase !== 'ready';
  return (
    <section className="panel settings-section full" id="updates-panel">
      <h2>{t("App & updates")}</h2>
      <p className="section-description">{t("Updates and shortcuts apply to this portable copy, not to one organization. GitHub receives no workspace data. Downloading and installing always require your action.")}</p>
      <p>{t("Installed version: ")}<strong>{state.appVersion}</strong></p>
      <p id="update-status" role="status" aria-live="polite">{status}</p>
      <ProgressBar id="update-progress" thickness="large" max={100} value={update.percent ?? 0} hidden={update.phase !== 'downloading'} aria-label={t("Update download progress")} />
      <AutoCheck saved={Boolean(update.autoCheck)} version={version} disabled={!supported || busy} label={t("Check for updates at startup")} onChange={updates.changeAutoCheck} />
      <div className="storage-actions">
        <BarButton id="update-check" disabled={!supported || busy} icon={<Icon name="reset" />} onClick={updates.check}>{t("Check for updates")}</BarButton>
        <BarButton id="update-download" appearance="primary" hidden={download} disabled={download} icon={<Icon name="arrow-in" />} onClick={updates.download}>{t("Download update")}</BarButton>
        <BarButton id="update-install" appearance="primary" hidden={install} disabled={install} onClick={updates.install}>{t("Install and restart")}</BarButton>
        <BarButton id="update-release" icon={<Icon name="external" />} onClick={updates.openReleases}>{t("View releases")}</BarButton>
      </div>
      <hr />
      <h3>{t("Windows shortcut")}</h3>
      <p className="section-description">{t("Create a shortcut to the portable launcher, not the temporary app. Remove old broken pins, then pin the new shortcut or the running app once. Moving the portable folder requires recreating its shortcut.")}</p>
      <BarButton id="create-shortcut" disabled={browser || !window.workspace?.createShortcut || busy} icon={<Icon name="link" />} onClick={updates.createShortcut}>{t("Create desktop shortcut")}</BarButton>
    </section>
  );
}

// The box keeps the choice just made until the app confirms or restores the saved one with the next drawing of the panel.
function AutoCheck({ saved, version, disabled, label, onChange }) {
  const [checked, setChecked] = useState(saved);
  useLayoutEffect(() => setChecked(saved), [saved, version]);
  return <Checkbox className="update-auto" id="update-auto" checked={checked} disabled={disabled} label={label} onChange={(event, data) => { setChecked(data.checked === true); onChange(event); }} />;
}
