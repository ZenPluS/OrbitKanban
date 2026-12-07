// Confirmation prompt shown in the modal dialog; the confirm button stays disabled while the action runs.
import { useRef, useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';

export function ConfirmDialog({ title, message, action, tone, onConfirm }) {
  const app = useApp(), { t } = useText(), [busy, setBusy] = useState(false), running = useRef(false);
  const confirm = app.notifier.action(async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try { await onConfirm(); } finally {
      running.current = false;
      setBusy(false);
    }
  });
  return (
    <>
      <div className="modal-heading"><h2>{t(title)}</h2></div>
      <p className="confirm-message">{t(message)}</p>
      <div className="modal-actions">
        <span className="spacer" />
        <button className="button" data-close="">{t("Cancel")}</button>
        <button className={`button ${tone}`} id="confirm-action" disabled={busy} onClick={confirm}>{t(action)}</button>
      </div>
    </>
  );
}
