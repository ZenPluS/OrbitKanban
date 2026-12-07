// Top-bar badge of a detected app update; it stays after the notice is dismissed.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function UpdateBadge() {
  const app = useApp(), { t, fill } = useText(), { version } = app.state.updateState;
  const title = fill("Update available: v{0}", version);
  return (
    <button id="update-badge" type="button" className="button topbar-tool" hidden={!app.updates.updateAvailable()} title={title} aria-label={title} onClick={app.updates.openUpdates}>
      <Icon name="reset" /><span className="update-badge-label">{`${t("App update")} · v${version}`}</span><span className="update-badge-dot" aria-hidden="true" />
    </button>
  );
}
