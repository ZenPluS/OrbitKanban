// Whole interface: sidebar, top bar, update notice, current view, footer, modal dialog and notification.
import { SidebarView } from './SidebarView.jsx';
import { TopbarView } from './TopbarView.jsx';
import { ContentHost } from './ContentHost.jsx';
import { FooterView } from './FooterView.jsx';
import { UpdateNotice } from '../settings/UpdateNotice.jsx';
import { ModalHost } from '../dialogs/ModalHost.jsx';
import { ToastHost } from '../feedback/ToastHost.jsx';
import { FormDesignerHost } from '../settings/designer/FormDesignerHost.jsx';

export function AppView() {
  return (
    <>
      <SidebarView />
      <main>
        <TopbarView />
        <UpdateNotice />
        <ContentHost />
        <FooterView />
      </main>
      <ModalHost />
      <ToastHost />
      <FormDesignerHost />
    </>
  );
}
