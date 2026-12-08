// Top-bar badge of a detected app update; it stays after the notice is dismissed.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';

export function UpdateBadge() {
  const app = useApp(), { t, fill } = useText(), { version } = app.state.updateState;
  const title = fill("Update available: v{0}", version);
  return (
    <BarButton id="update-badge" hidden={!app.updates.updateAvailable()} title={title} aria-label={title} icon={<Icon name="reset" />} onClick={app.updates.openUpdates}>
      <span className="update-badge-label">{`${t("App update")} · v${version}`}</span><span className="update-badge-dot" aria-hidden="true" />
    </BarButton>
  );
}
