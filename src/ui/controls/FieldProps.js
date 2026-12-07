// Container and control attributes shared by the form field editors: layout placement, required marks and required errors.
import { useLayoutEffect, useRef } from 'react';
import { classes } from '../kit/classes.js';

// box: { id, required, error, style, rich } describes a field placed in a task form; editors outside a form receive no box.
export const boxProps = (box, className) => ({
  className: classes(className, box?.rich && 'is-rich-field', box?.error && 'is-invalid'),
  'data-form-field': box?.id,
  'data-required': box?.required ? 'true' : undefined,
  style: box?.style
});

// Required state of a control inside a FieldBox, whose Fluent Field adds the error state and description itself.
export const requiredProps = box => ({ 'aria-required': box?.required ? 'true' : undefined });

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
