// Required error of a field in a task form, referenced by the aria-describedby of its controls.
import { useText } from '../view/AppContext.js';

export function FieldError({ box }) {
  const { t } = useText();
  return box?.error ? <small className="field-error" id={box.error}>{t("This field is required.")}</small> : null;
}
