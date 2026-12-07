// Form designer dialog: the controller creates the body-level <dialog>, this host draws the designer into it while it is open.
import { createPortal } from 'react-dom';
import { useApp, useRegion } from '../../view/AppContext.js';
import { DesignerView } from './DesignerView.jsx';

export function FormDesignerHost() {
  const app = useApp();
  useRegion('designer');
  const session = app.formDesigner.session;
  return session ? createPortal(<DesignerView session={session} />, session.dialog) : null;
}
