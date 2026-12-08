// Undo and redo buttons of the open organization.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';

export function HistoryButtons() {
  const app = useApp(), { t } = useText(), titled = Boolean(app.state.data);
  useRegion('topbar');
  const { undo, redo } = app.history.availability();
  const undoLabel = t("Undo (Ctrl+Z)"), redoLabel = t("Redo (Ctrl+Y)");
  return (
    <>
      <BarButton appearance="subtle" id="undo-button" disabled={!undo} title={titled ? undoLabel : undefined} aria-label={undoLabel} icon={<Icon name="undo" />} onClick={app.toolbar.undo} />
      <BarButton appearance="subtle" id="redo-button" disabled={!redo} title={titled ? redoLabel : undefined} aria-label={redoLabel} icon={<Icon name="redo" />} onClick={app.toolbar.redo} />
    </>
  );
}
