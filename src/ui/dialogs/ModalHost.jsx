// Modal dialog; its content is either a component or markup written by a controller that is not ported yet.
import { Fragment } from 'react';
import { useApp, useRegion } from '../view/AppContext.js';

export function ModalHost() {
  const app = useApp(), content = app.modal.content;
  useRegion('modal');
  return <dialog id="modal"><div id="modal-content">{content && <Fragment key={content.key}>{content.node}</Fragment>}</div></dialog>;
}
