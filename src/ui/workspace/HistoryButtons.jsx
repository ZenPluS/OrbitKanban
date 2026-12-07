// Undo and redo buttons of the open organization.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function HistoryButtons() {
  const app = useApp(), { t } = useText(), titled = Boolean(app.state.data);
  useRegion('topbar');
  const { undo, redo } = app.history.availability();
  const undoLabel = t("Undo (Ctrl+Z)"), redoLabel = t("Redo (Ctrl+Y)");
  return (
    <>
      <button type="button" className="button subtle topbar-tool" id="undo-button" disabled={!undo} title={titled ? undoLabel : undefined} aria-label={undoLabel} onClick={app.toolbar.undo}><Icon name="undo" /></button>
      <button type="button" className="button subtle topbar-tool" id="redo-button" disabled={!redo} title={titled ? redoLabel : undefined} aria-label={redoLabel} onClick={app.toolbar.redo}><Icon name="redo" /></button>
    </>
  );
}
