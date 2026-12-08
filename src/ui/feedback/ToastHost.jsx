// Notification; errors raised while a dialog is open are drawn inside it so they stay above the backdrop.
// Drawn outside the Fluent provider's element, it carries the theme's variables so its colors come from the Fluent tokens.
import { createPortal } from 'react-dom';
import { useApp, useRegion } from '../view/AppContext.js';
import { classes } from '../kit/classes.js';
import { useThemeVariables } from '../kit/useThemeVariables.js';

export function ToastHost() {
  const app = useApp(), { text, className, inModal } = app.notifier.toast, theme = useThemeVariables();
  useRegion('toast');
  return createPortal(<div id="toast" role="status" aria-live="polite" className={classes(theme, className)}>{text}</div>, (inModal && document.getElementById('modal')) || document.body);
}