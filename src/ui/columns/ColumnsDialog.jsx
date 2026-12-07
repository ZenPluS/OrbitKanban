// Columns dialog of the task and issue lists: edits a copy of the configured columns and applies it in one step.
import { Button } from '@fluentui/react-components';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { useApp, useText } from '../view/AppContext.js';
import { ColumnList } from './ColumnList.jsx';

export function ColumnsDialog({ kind, columns }) {
  const app = useApp(), { state } = app, { t } = useText();
  const restoreDefaults = () => { columns.splice(0, columns.length, ...app.columnEditor.configuredColumns(kind, state.data.settings, [])); app.view.refresh('columns-dialog'); };
  const apply = app.notifier.action(async () => {
    await app.history.commit(next => { next.settings[kind === 'tasks' ? 'taskColumns' : 'issueColumns'] = structuredClone(columns); });
    app.savedViews.clearActiveSavedView();
    document.getElementById('modal').close();
    app.shell.rerenderPreservingView();
    app.notifier.notify("Columns updated.");
  });
  return (
    <>
      <DialogHeading eyebrow={t("TASK")} title={t("List columns")} />
      <p className="section-description">{t("Tick the columns to show and drag them (or use the arrows) to change their order. Hiding a column does not delete any data.")}</p>
      <p className="section-description">{t("Pinned columns keep their original positions and stop beside earlier pinned columns only when scrolling reaches them.")}</p>
      <ColumnList id="columns-dialog-editor" kind={kind} region="columns-dialog" columns={() => columns} settings={() => state.data.settings} />
      <div className="modal-actions">
        <Button type="button" id="columns-default" onClick={restoreDefaults}>{t("Restore defaults")}</Button>
        <span className="spacer" />
        <Button type="button" data-close="">{t("Cancel")}</Button>
        <Button type="button" appearance="primary" id="columns-apply" onClick={apply}>{t("Apply")}</Button>
      </div>
    </>
  );
}
