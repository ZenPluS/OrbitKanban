// Menu button that folds the sidebar; it sits at the toolbar end next to the sidebar.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function SidebarToggle() {
  const app = useApp(), { t } = useText(), collapsed = app.sidebar.sidebarCollapsed;
  return (
    <button type="button" className="button subtle topbar-tool" id="sidebar-toggle" aria-controls="sidebar" aria-expanded={!collapsed} aria-keyshortcuts="Control+B" aria-label={t("Sidebar")} title={t(collapsed ? "Expand the sidebar (Ctrl+B)" : "Collapse the sidebar (Ctrl+B)")} onClick={app.sidebar.toggleSidebar}>
      <Icon name="menu" />
    </button>
  );
}
