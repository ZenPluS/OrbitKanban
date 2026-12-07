// Badge of a board that follows a saved view.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function ViewChip() {
  const app = useApp(), { fill } = useText(), saved = app.sections.savedViewOf(app.sections.current());
  if (!saved) return null;
  return <span className="view-label section-view-chip" title={app.savedViews.savedViewSummary(saved)}><Icon name="filter" />{fill("View: {0}", saved.name)}</span>;
}
