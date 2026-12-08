// Menu button that folds the sidebar; it sits at the toolbar end next to the sidebar.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';

export function SidebarToggle() {
  const app = useApp(), { t } = useText(), collapsed = app.sidebar.sidebarCollapsed;
  return (
    <BarButton appearance="subtle" id="sidebar-toggle" aria-controls="sidebar" aria-expanded={!collapsed} aria-keyshortcuts="Control+B" aria-label={t("Sidebar")} title={t(collapsed ? "Expand the sidebar (Ctrl+B)" : "Collapse the sidebar (Ctrl+B)")} icon={<Icon name="menu" />} onClick={app.sidebar.toggleSidebar} />
  );
}
