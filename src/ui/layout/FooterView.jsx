// Footer with the local storage promise and the data folder button.
import { Button } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function FooterView() {
  const app = useApp(), { t } = useText();
  useRegion('chrome');
  return (
    <footer>
      <span><i className="connection-dot" />{' ' + t("No cloud. No account. Everything under control.")}</span>
      <Button appearance="subtle" size="small" id="folder-button" icon={<Icon name="folder" />} onClick={app.toolbar.openDataFolder}>{t("Open data folder")}</Button>
    </footer>
  );
}
