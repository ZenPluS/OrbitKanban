// List columns panel: ColumnEditor draws the task columns, which can be restored to the defaults.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function ListColumnsPanel() {
  const { settingsView } = useApp(), { t } = useText();
  return (
    <section className="panel settings-section" id="columns-panel">
      <h2>{t("List columns")}</h2>
      <p className="section-description">{t("Choose which columns the task list shows and in what order. Hiding a column does not delete any data. You can also do this with the “Columns” button above the table.")}</p>
      <div id="columns-editor" />
      <button type="button" className="button" id="reset-columns" onClick={settingsView.resetColumns}><Icon name="reset" />{t("Restore default columns")}</button>
    </section>
  );
}
