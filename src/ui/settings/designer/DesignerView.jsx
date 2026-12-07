// Content of the form designer dialog: tool bar, field list, form preview, properties, drop indicator and drag ghost.
import { useMemo } from 'react';
import { useText } from '../../view/AppContext.js';
import { DesignerBar } from './DesignerBar.jsx';
import { DesignerCanvas } from './DesignerCanvas.jsx';
import { DesignerPalette } from './DesignerPalette.jsx';
import { DesignerProperties } from './DesignerProperties.jsx';

export function DesignerView({ session }) {
  const { t } = useText();
  // The pane is drawn again with fresh inputs only when the controller asks for it (propsKey); typing keeps it as it is.
  const properties = useMemo(() => <DesignerProperties key={session.propsKey} session={session} />, [session, session.propsKey]);
  return (
    <>
      <DesignerBar session={session} />
      <div className="designer-body">
        <DesignerPalette session={session} />
        <DesignerCanvas session={session} />
        <aside className="designer-props" id="designer-props" aria-label={t("Properties")}>{properties}</aside>
      </div>
      {/* Positioned and shown by DesignerPointer while dragging. */}
      <div className="designer-drop-indicator" hidden />
      <div className="designer-drag-ghost" hidden />
    </>
  );
}
