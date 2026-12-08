// Form designer dialog: the controller creates the body-level <dialog>, this host draws the designer into it while it is open.
// The dialog is outside the app's Fluent provider, so the designer takes the theme tokens and the dialog text size of its own scope,
// and Fluent popups opened inside take the dialog as their mount node to stay in its top layer.
import { createPortal } from 'react-dom';
import { PortalMountNodeProvider } from '@fluentui/react-components';
import { useApp, useRegion } from '../../view/AppContext.js';
import { AreaScope } from '../../kit/AreaScope.jsx';
import { DesignerView } from './DesignerView.jsx';

export function FormDesignerHost() {
  const app = useApp();
  useRegion('designer');
  const session = app.formDesigner.session;
  return session ? createPortal(
    <PortalMountNodeProvider value={session.dialog}>
      <AreaScope area="dialogs"><DesignerView session={session} /></AreaScope>
    </PortalMountNodeProvider>, session.dialog) : null;
}