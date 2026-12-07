// Whole interface: sidebar, top bar, update notice, current view, footer, modal dialog, notification, popovers and form designer.
import { SidebarView } from './SidebarView.jsx';
import { TopbarView } from './TopbarView.jsx';
import { ContentHost } from './ContentHost.jsx';
import { FooterView } from './FooterView.jsx';
import { UpdateNotice } from '../settings/UpdateNotice.jsx';
import { ModalHost } from '../dialogs/ModalHost.jsx';
import { ToastHost } from '../feedback/ToastHost.jsx';
import { ColorPickerPopover } from '../controls/ColorPickerPopover.jsx';
import { TagMenuPopover } from '../tasks/TagMenuPopover.jsx';
import { MarkMenuPopover } from '../tasks/MarkMenuPopover.jsx';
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
      <ColorPickerPopover />
      <TagMenuPopover />
      <MarkMenuPopover />
      <FormDesignerHost />
    </>
  );
}
