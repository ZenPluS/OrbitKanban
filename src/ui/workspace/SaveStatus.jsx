// Connection and save state shown in the top bar.
import { useApp, useRegion, useText } from '../view/AppContext.js';

export function SaveStatus() {
  const app = useApp(), { state } = app, { t } = useText();
  useRegion('topbar');
  const dot = text => <><i className="connection-dot" />{' ' + text}</>;
  const body = state.saveStatus === 'saving' ? t("Saving…")
    : state.saveStatus === 'failed' ? t("Save failed")
    : state.saveStatus === 'saved' ? dot(t("Everything saved locally"))
    : dot(t(!state.online ? "App not reachable" : app.browserMode() ? "Synced with the app" : "Local archive"));
  return <span id="save-status" className={state.online ? undefined : 'offline'}>{body}</span>;
}
