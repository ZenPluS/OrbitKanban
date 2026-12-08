// Top bar: sidebar toggle, breadcrumb, update badge, search, undo/redo and save status.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { UpdateBadge } from '../settings/UpdateBadge.jsx';
import { HistoryButtons } from '../workspace/HistoryButtons.jsx';
import { SaveStatus } from '../workspace/SaveStatus.jsx';
import { SidebarToggle } from './SidebarToggle.jsx';

export function TopbarView() {
  const app = useApp(), { state } = app, { t, term } = useText();
  useRegion('chrome');
  const right = state.data?.settings.sidebarPosition === 'right';
  const tab = !state.data ? 'Tasks' : state.view === 4 ? t("Settings") : state.view === 5 ? term("Guide") : app.sections.title(app.sections.typeOf(state.view));
  return (
    <header className="topbar">
      <div className="topbar-left">
        {!right && <SidebarToggle />}
        <span className="breadcrumb">Workspace</span><span className="separator">/</span><span id="current-tab">{tab}</span>
      </div>
      <div className="topbar-right">
        <UpdateBadge />
        <BarButton appearance="subtle" className="global-search-button" id="global-search" title={state.data ? t("Search OrbitKanban (Ctrl+K)") : undefined} icon={<Icon name="search" />} onClick={app.toolbar.openGlobalSearch}>
          <span id="global-search-label">{t("Search")}</span><kbd>Ctrl K</kbd>
        </BarButton>
        <HistoryButtons />
        <SaveStatus />
        <span className="avatar">ME</span>
        {right && <SidebarToggle />}
      </div>
    </header>
  );
}
