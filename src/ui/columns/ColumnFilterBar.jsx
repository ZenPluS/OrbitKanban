// Bar above a table listing its column filters: each one reopens its dialog, the last button removes them all.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function ColumnFilterBar({ kind }) {
  const app = useApp(), { t } = useText(), filters = app.state.columnFilters[kind], ids = Object.keys(filters);
  if (!ids.length) return null;
  return (
    <div className="column-filter-bar">
      {ids.map(id => {
        const name = app.columns.columnName(id, kind), summary = app.columnFilterPanel.filterSummary(id, kind, filters[id]), short = summary.length > 48 ? `${summary.slice(0, 47)}…` : summary;
        return (
          <button key={id} className="button small" data-filter-column={id} title={`${name}: ${summary}`} onClick={() => app.columnFilterPanel.columnFilterDialog(id, kind)}>
            {name}{short && <>: <span className="filter-summary">{short}</span></>}<Icon name="chevron-down" />
          </button>
        );
      })}
      <button className="button small subtle" data-clear-column-filters="" onClick={() => app.columnFilterPanel.clearColumnFilters(kind)}>{t("Clear column filters")}</button>
    </div>
  );
}
