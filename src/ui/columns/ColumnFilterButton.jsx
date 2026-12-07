// Funnel button in a column heading that opens the filter dialog of the column; highlighted while a filter is set.
import { ColumnFilters } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';

export function ColumnFilterButton({ id, kind }) {
  const app = useApp(), { t } = useText(), active = ColumnFilters.activeFilter(app.state.columnFilters[kind][id]);
  return (
    <button type="button" className={classes('column-filter-button', active && 'active')} data-filter-column={id} aria-haspopup="dialog" aria-label={`${t("Filter column")}: ${app.columns.columnName(id, kind)}`} title={t("Filter column")}
      onClick={() => app.columnFilterPanel.columnFilterDialog(id, kind)}>
      <Icon name="filter" />
    </button>
  );
}
