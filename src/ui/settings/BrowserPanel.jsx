// Browser access panel: address of this organization for browser tabs on this PC.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';

export function BrowserPanel() {
  const app = useApp(), { state, settingsView } = app, { t } = useText(), browser = app.browserMode(), unavailable = !state.browserUrl;
  return (
    <section className="panel settings-section full" id="browser-panel">
      <h2>{t("Browser access")}</h2>
      <p className="section-description">{t("While OrbitKanban is open you can also work from a browser on this PC, with different organizations in separate tabs. Changes sync in real time between the app and the tabs.")}</p>
      <code className="data-path" id="browser-url">{state.browserUrl || t("Not available")}</code>
      <div className="storage-actions">
        <BarButton id="browser-open" disabled={unavailable} icon={<Icon name="globe" />} onClick={settingsView.openBrowser}>{t(browser ? "Open in new tab" : "Open in browser")}</BarButton>
        <BarButton id="browser-copy" disabled={unavailable} icon={<Icon name="copy" />} onClick={settingsView.copyBrowserAccess}>{t(browser ? "Copy address" : "Copy access link")}</BarButton>
      </div>
      <p className="muted">{t(browser ? "You are using OrbitKanban from the browser: the app on the PC must stay open. Each tab can show a different organization." : "Reachable only from this computer (127.0.0.1) and protected by a personal key: the access link contains the key, do not share it. Closing the app disconnects the browser tabs.")}</p>
    </section>
  );
}
