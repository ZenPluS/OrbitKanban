// Storage panel: data folder, backup export and import, workspace clearing and the daily backups that BackupSettings lists.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function StoragePanel() {
  const { state, settingsView } = useApp(), { t } = useText();
  return (
    <section className="panel settings-section full" id="storage-panel">
      <div className="storage-heading">
        <div><h2>{t("Data that travels with you")}</h2><p className="section-description">{t("Local JSON archive with an automatic copy of the previous save.")}</p></div>
        <span className="readonly-badge">{t("100% LOCAL")}</span>
      </div>
      <code className="data-path">{state.dataFolder}</code>
      <div className="storage-actions">
        <button className="button" id="export-data" onClick={settingsView.exportData}><Icon name="export" />{t("Export backup")}</button>
        <button className="button" id="import-data" onClick={settingsView.importData}><Icon name="import" />{t("Import backup")}</button>
        <button className="button" id="open-folder" onClick={settingsView.openFolder}>{t("Open data folder")}</button>
        <span className="spacer" />
        <button className="button danger" id="clear-data" onClick={settingsView.clearData}>{t("Clear workspace data")}</button>
      </div>
      <div className="backup-section">
        <div className="storage-heading">
          <div><h3>{t("Automatic backups")}</h3><p className="section-description">{t("One copy per day, kept in the data folder for the last 14 days. You can restore one without losing the current archive: the standard .bak backup is created first.")}</p></div>
          <button type="button" className="button small" id="refresh-backups" onClick={settingsView.refreshBackups}>{t("Refresh backups")}</button>
        </div>
        <p id="backup-status" className="muted" role="status" aria-live="polite" />
        <div id="backup-list" onClick={settingsView.restoreBackup} />
      </div>
      <p className="muted">{t("To share the app, close it and copy the executable together with the data folder. Do not run copies using the same data folder at the same time.")}</p>
    </section>
  );
}
