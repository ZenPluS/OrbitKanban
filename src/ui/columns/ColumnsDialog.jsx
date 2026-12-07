// Columns dialog of the task and issue lists: edits a copy of the configured columns and applies it in one step.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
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
      <div className="modal-heading">
        <div><div className="eyebrow">{t("TASK")}</div><h2>{t("List columns")}</h2></div>
        <button type="button" className="icon-button" data-close="" aria-label={t("Close")}><Icon name="close" /></button>
      </div>
      <p className="section-description">{t("Tick the columns to show and drag them (or use the arrows) to change their order. Hiding a column does not delete any data.")}</p>
      <p className="section-description">{t("Pinned columns keep their original positions and stop beside earlier pinned columns only when scrolling reaches them.")}</p>
      <ColumnList id="columns-dialog-editor" kind={kind} region="columns-dialog" columns={() => columns} settings={() => state.data.settings} />
      <div className="modal-actions">
        <button type="button" className="button" id="columns-default" onClick={restoreDefaults}>{t("Restore defaults")}</button>
        <span className="spacer" />
        <button type="button" className="button" data-close="">{t("Cancel")}</button>
        <button type="button" className="button primary" id="columns-apply" onClick={apply}>{t("Apply")}</button>
      </div>
    </>
  );
}
