// Deletion prompt drawn over the open dialog without closing it; Escape cancels and Tab keeps the focus on its buttons.
import { useRef, useState } from 'react';
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { DangerButton } from '../kit/DangerButton.jsx';
import { DialogHeading } from '../kit/DialogHeading.jsx';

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
        <DialogHeading title={t(title)} titleId="confirm-overlay-title" close={false} />
        <p className="confirm-message" id="confirm-overlay-message">{t(message)}</p>
        <div className="modal-actions">
          <span className="spacer" />
          <Button ref={cancel} type="button" data-confirm-cancel="" disabled={busy} onClick={() => onClose()}>{t("Cancel")}</Button>
          <DangerButton ref={confirmButton} filled data-confirm-action="" disabled={busy} onClick={confirm}>{t("Delete")}</DangerButton>
        </div>
      </section>
    </div>
  );
}
