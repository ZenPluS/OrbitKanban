// App & updates panel: installed version, update state and actions, startup check and the Windows shortcut.
import { useLayoutEffect, useRef } from 'react';
import { useApp, useRegion, useText } from '../view/AppContext.js';

const MESSAGES = {
  idle: "Ready to check for updates.", checking: "Checking GitHub releases…", available: "A new version is available.",
  latest: "You are using the latest version.", downloading: "Downloading update…", ready: "Update verified and ready to install.",
  installing: "The app is restarting to install an update.", error: "Update failed."
};

export function UpdatesPanel() {
  const app = useApp(), { state, updates } = app, { t } = useText(), update = state.updateState, browser = app.browserMode();
  useRegion('settings-updates');
  const autoRef = useRef(null);
  const supported = !browser && update.supported, busy = ['checking', 'downloading', 'installing'].includes(update.phase);
  const status = !supported ? t(browser ? "Manage updates from the desktop app. Browser tabs reconnect after it restarts." : "Updates can only be installed from the Windows portable app.") :
    `${t(MESSAGES[update.phase] || MESSAGES.idle)}${update.version ? ` v${update.version}` : ''}${update.phase === 'downloading' ? ` (${update.percent}%)` : ''}${update.error ? ` ${t(update.error)}` : ''}`;
  const download = !supported || update.phase !== 'available', install = !supported || update.phase !== 'ready';
  // The box keeps the choice just made until the app confirms or restores the saved one.
  useLayoutEffect(() => { autoRef.current.checked = update.autoCheck; });
  return (
    <section className="panel settings-section full" id="updates-panel">
      <h2>{t("App & updates")}</h2>
      <p className="section-description">{t("Updates and shortcuts apply to this portable copy, not to one organization. GitHub receives no workspace data. Downloading and installing always require your action.")}</p>
      <p>{t("Installed version: ")}<strong>{state.appVersion}</strong></p>
      <p id="update-status" role="status" aria-live="polite">{status}</p>
      <progress id="update-progress" max="100" hidden={update.phase !== 'downloading'} aria-label={t("Update download progress")} value={update.percent} />
      <label className="field checkbox-field"><input type="checkbox" id="update-auto" ref={autoRef} disabled={!supported || busy} onChange={updates.changeAutoCheck} /><span>{t("Check for updates at startup")}</span></label>
      <div className="storage-actions">
        <button type="button" className="button" id="update-check" disabled={!supported || busy} onClick={updates.check}>{t("Check for updates")}</button>
        <button type="button" className="button" id="update-download" hidden={download} disabled={download} onClick={updates.download}>{t("Download update")}</button>
        <button type="button" className="button primary" id="update-install" hidden={install} disabled={install} onClick={updates.install}>{t("Install and restart")}</button>
        <button type="button" className="button" id="update-release" onClick={updates.openReleases}>{t("View releases")}</button>
      </div>
      <hr />
      <h3>{t("Windows shortcut")}</h3>
      <p className="section-description">{t("Create a shortcut to the portable launcher, not the temporary app. Remove old broken pins, then pin the new shortcut or the running app once. Moving the portable folder requires recreating its shortcut.")}</p>
      <button type="button" className="button" id="create-shortcut" disabled={browser || !window.workspace?.createShortcut || busy} onClick={updates.createShortcut}>{t("Create desktop shortcut")}</button>
    </section>
  );
}
