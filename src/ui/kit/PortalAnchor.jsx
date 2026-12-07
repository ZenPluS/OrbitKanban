// Link to the record on its platform; TaskPresenter opens it in the default browser.
import { useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function PortalAnchor({ url, code, className = 'external-link' }) {
  const { t } = useText();
  if (!url) return null;
  return <a className={className} href={url} data-open-url="" title={`${t("Open in the default browser")}: ${url}`} aria-label={`${t("Open on the platform")} ${code}`}><Icon name="external" /></a>;
}
