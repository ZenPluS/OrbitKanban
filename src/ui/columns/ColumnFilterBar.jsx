// Bar above a table listing its column filters: each one reopens its dialog, the last button removes them all.
import { Button } from '@fluentui/react-components';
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
          <Button key={id} size="small" data-filter-column={id} title={`${name}: ${summary}`} icon={<Icon name="chevron-down" />} iconPosition="after" onClick={() => app.columnFilterPanel.columnFilterDialog(id, kind)}>
            <span>{name}{short && <>: <span className="filter-summary">{short}</span></>}</span>
          </Button>
        );
      })}
      <Button size="small" appearance="subtle" data-clear-column-filters="" onClick={() => app.columnFilterPanel.clearColumnFilters(kind)}>{t("Clear column filters")}</Button>
    </div>
  );
}
