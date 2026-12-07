// Confirmation prompt shown in the modal dialog; the confirm button stays disabled while the action runs.
import { useRef, useState } from 'react';
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { DangerButton } from '../kit/DangerButton.jsx';
import { DialogHeading } from '../kit/DialogHeading.jsx';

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
  const button = { id: 'confirm-action', disabled: busy, onClick: confirm, children: t(action) };
  return (
    <>
      <DialogHeading title={t(title)} close={false} />
      <p className="confirm-message">{t(message)}</p>
      <div className="modal-actions">
        <span className="spacer" />
        <Button type="button" data-close="">{t("Cancel")}</Button>
        {tone === 'danger' ? <DangerButton filled {...button} /> : <Button type="button" appearance="primary" {...button} />}
      </div>
    </>
  );
}
