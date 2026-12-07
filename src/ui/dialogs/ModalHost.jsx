// Modal dialog; its content is either a component or markup written by a controller that is not ported yet.
import { Fragment } from 'react';
import { useApp, useRegion } from '../view/AppContext.js';
import { ConfirmOverlay } from './ConfirmOverlay.jsx';

export function ModalHost() {
  const app = useApp(), { content, overlay } = app.modal;
  useRegion('modal');
  return (
    <dialog id="modal">
      <div id="modal-content">
        {content && <Fragment key={content.key}>{content.node}</Fragment>}
        {overlay && <ConfirmOverlay key={overlay.key} title={overlay.title} message={overlay.message} onConfirm={overlay.onConfirm} onClose={overlay.onClose} />}
      </div>
    </dialog>
  );
}
