// Container, label and error helpers shared by the form field editors: layout placement, required marks and required errors.
import { useLayoutEffect, useRef } from 'react';
import { useText } from '../view/AppContext.js';
import { classes } from '../kit/classes.js';

// box: { id, required, error, style, rich } describes a field placed in a task form; editors outside a form receive no box.
export const boxProps = (box, className) => ({
  className: classes(className, box?.rich && 'is-rich-field', box?.error && 'is-invalid'),
  'data-form-field': box?.id,
  'data-required': box?.required ? 'true' : undefined,
  style: box?.style
});

// Attributes of the controls that the required check flags (text inputs, selects, rich editors and choice buttons).
export const controlProps = box => ({
  'aria-required': box?.required ? 'true' : undefined,
  'aria-invalid': box?.error ? 'true' : undefined,
  'aria-describedby': box?.error || undefined
});

// The kit choice buttons take no extra attributes, so the attributes are written on the button inside the returned ref.
export function useChoiceControl(box) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const button = ref.current?.querySelector('[data-choice-field]');
    if (!button) return;
    for (const [name, value] of Object.entries(controlProps(box))) {
      if (value === undefined) button.removeAttribute(name);
      else button.setAttribute(name, value);
    }
  });
  return ref;
}

// Label text followed by the required mark, wrapped like the legacy required marking.
export function RequiredText({ box, children }) {
  const { t } = useText();
  if (!box?.required) return children;
  const mark = <span className="required-mark" aria-hidden="true" title={t("Required")}>*</span>;
  return String(children).trim() ? <span>{children}{mark}</span> : <>{mark}{children}</>;
}

export function FieldError({ box }) {
  const { t } = useText();
  return box?.error ? <small className="field-error" id={box.error}>{t("This field is required.")}</small> : null;
}
