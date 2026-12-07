// Footer with the local storage promise and the data folder button.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function FooterView() {
  const app = useApp(), { t } = useText();
  useRegion('chrome');
  return (
    <footer>
      <span><i className="connection-dot" />{' ' + t("No cloud. No account. Everything under control.")}</span>
      <button id="folder-button" onClick={app.toolbar.openDataFolder}><Icon name="folder" /><span>{t("Open data folder")}</span></button>
    </footer>
  );
}
