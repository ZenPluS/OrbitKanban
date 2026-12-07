// Modal dialog: the component opened by ModalDialog and the confirmation drawn over it. Fluent popups opened inside take the
// dialog as their mount node, so they stay in its top layer above the backdrop.
import { Fragment, useState } from 'react';
import { PortalMountNodeProvider } from '@fluentui/react-components';
import { useApp, useRegion } from '../view/AppContext.js';
import { AreaScope } from '../kit/AreaScope.jsx';
import { ConfirmOverlay } from './ConfirmOverlay.jsx';

export function ModalHost() {
  const app = useApp(), { content, overlay } = app.modal, [dialog, setDialog] = useState(null);
  useRegion('modal');
  return (
    <dialog id="modal" ref={setDialog}>
      <PortalMountNodeProvider value={dialog ?? undefined}>
        <AreaScope area="dialogs">
          <div id="modal-content">
            {content && <Fragment key={content.key}>{content.node}</Fragment>}
            {overlay && <ConfirmOverlay key={overlay.key} title={overlay.title} message={overlay.message} onConfirm={overlay.onConfirm} onClose={overlay.onClose} />}
          </div>
        </AreaScope>
      </PortalMountNodeProvider>
    </dialog>
  );
}
