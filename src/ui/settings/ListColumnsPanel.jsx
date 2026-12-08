// List columns panel: the task columns of the draft, which can be restored to the defaults.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { ColumnList } from '../columns/ColumnList.jsx';

export function ListColumnsPanel() {
  const { state, settings, settingsView } = useApp(), { t } = useText();
  return (
    <section className="panel settings-section" id="columns-panel">
      <h2>{t("List columns")}</h2>
      <p className="section-description">{t("Choose which columns the task list shows and in what order. Hiding a column does not delete any data. You can also do this with the “Columns” button above the table.")}</p>
      <ColumnList id="columns-editor" kind="tasks" region="settings-column-editors" columns={() => state.settingsDraft.taskColumns} settings={() => state.settingsDraft} onEdit={settings.refreshSettingsState} />
      <BarButton id="reset-columns" icon={<Icon name="reset" />} onClick={settingsView.resetColumns}>{t("Restore default columns")}</BarButton>
    </section>
  );
}
