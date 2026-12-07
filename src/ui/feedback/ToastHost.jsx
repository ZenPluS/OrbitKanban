// Notification; errors raised while a dialog is open are drawn inside it so they stay above the backdrop.
import { createPortal } from 'react-dom';
import { useApp, useRegion } from '../view/AppContext.js';

export function ToastHost() {
  const app = useApp(), { text, className, inModal } = app.notifier.toast;
  useRegion('toast');
  return createPortal(<div id="toast" role="status" aria-live="polite" className={className}>{text}</div>, (inModal && document.getElementById('modal')) || document.body);
}
