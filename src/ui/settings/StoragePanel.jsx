// Storage panel: data folder, backup export and import, workspace clearing and the daily backups that BackupSettings lists.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { DangerButton } from '../kit/DangerButton.jsx';
import { BackupList } from './BackupList.jsx';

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
        <BarButton id="export-data" icon={<Icon name="export" />} onClick={settingsView.exportData}>{t("Export backup")}</BarButton>
        <BarButton id="import-data" icon={<Icon name="import" />} onClick={settingsView.importData}>{t("Import backup")}</BarButton>
        <BarButton id="open-folder" icon={<Icon name="folder" />} onClick={settingsView.openFolder}>{t("Open data folder")}</BarButton>
        <span className="spacer" />
        <DangerButton id="clear-data" icon={<Icon name="eraser" />} onClick={settingsView.clearData}>{t("Clear workspace data")}</DangerButton>
      </div>
      <div className="backup-section">
        <div className="storage-heading">
          <div><h3>{t("Automatic backups")}</h3><p className="section-description">{t("One copy per day, kept in the data folder for the last 14 days. You can restore one without losing the current archive: the standard .bak backup is created first.")}</p></div>
          <BarButton id="refresh-backups" icon={<Icon name="reset" />} onClick={settingsView.refreshBackups}>{t("Refresh backups")}</BarButton>
        </div>
        <BackupList />
      </div>
      <p className="muted">{t("To share the app, close it and copy the executable together with the data folder. Do not run copies using the same data folder at the same time.")}</p>
    </section>
  );
}
