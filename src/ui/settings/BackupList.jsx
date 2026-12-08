// Daily backups of the data folder, loaded by BackupSettings, each with its restore button.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { DangerButton } from '../kit/DangerButton.jsx';

export function BackupList() {
  const { backups, settingsView } = useApp(), { t, fill } = useText(), list = backups.backupsOfDraft();
  useRegion('settings-backups');
  return (
    <>
      <p id="backup-status" className="muted" role="status" aria-live="polite">{list && fill("Backups available: {0} of {1}.", list.backups.length, list.retention)}</p>
      <div id="backup-list" onClick={settingsView.restoreBackup}>
        {list && (list.backups.length ? list.backups.map(backup => {
          const { label, size } = backups.describeBackup(backup);
          return (
            <article className="backup-item" key={backup.fileName}>
              <div className="backup-info"><strong>{label}</strong><small>{`${size} · ${backup.fileName}`}</small></div>
              <DangerButton data-restore-backup={backup.fileName}>{t("Restore…")}</DangerButton>
            </article>
          );
        }) : <p className="backup-empty">{t("No automatic backups are available yet.")}</p>)}
      </div>
    </>
  );
}
