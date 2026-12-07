// Deletion prompt drawn over the open dialog without closing it; Escape cancels and Tab keeps the focus on its buttons.
import { useRef, useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';

export function ConfirmOverlay({ title, message, onConfirm, onClose }) {
  const app = useApp(), { t } = useText(), [busy, setBusy] = useState(false), running = useRef(false), cancel = useRef(null), confirmButton = useRef(null);
  const confirm = app.notifier.action(async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      running.current = false;
      setBusy(false);
    }
  });
  const keyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      (event.shiftKey ? confirmButton : cancel).current.focus();
    }
  };
  return (
    <div className="confirm-overlay" onKeyDown={keyDown}>
      <section className="confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-overlay-title" aria-describedby="confirm-overlay-message">
        <div className="modal-heading"><h2 id="confirm-overlay-title">{t(title)}</h2></div>
        <p className="confirm-message" id="confirm-overlay-message">{t(message)}</p>
        <div className="modal-actions">
          <span className="spacer" />
          <button ref={cancel} type="button" className="button" data-confirm-cancel="" disabled={busy} onClick={() => onClose()}>{t("Cancel")}</button>
          <button ref={confirmButton} type="button" className="button danger" data-confirm-action="" disabled={busy} onClick={confirm}>{t("Delete")}</button>
        </div>
      </section>
    </div>
  );
}
