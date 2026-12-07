// Container of one form field on Fluent's Field: the label with the required mark, the required error, and the attributes TaskForm
// reads (data-form-field, data-required) with the place in the section grid. box is the { id, required, error, style, rich } of a
// task form; fields outside a designed form receive no box. Required stays an aria state: the native attribute would stop the
// submit before the app names every missing field.
import { Field } from '@fluentui/react-components';
import { boxProps } from '../controls/FieldProps.js';
import { useText } from '../view/AppContext.js';
import { classes } from './classes.js';

// Required mark in the required slot of a Fluent Label; the class is the one the required checks look for.
export const requiredMark = (box, t) => box?.required ? { className: 'required-mark', title: t("Required"), children: '*' } : undefined;

// controlId and labelId keep the ids the app and its checks use for the control and the label. The field class keeps the
// layout hooks of the forms (section grids, hidden settings rows) on the Fluent Field.
export function FieldBox({ box, label, hint, controlId, labelId, className, children, ...props }) {
  const { t } = useText();
  const heading = label === undefined ? undefined : { children: label, required: requiredMark(box, t), ...(controlId ? { htmlFor: controlId } : {}), ...(labelId ? { id: labelId } : {}) };
  const error = box?.error ? { id: box.error, className: 'field-error', children: t("This field is required.") } : undefined;
  return (
    <Field {...props} {...boxProps(box, classes('field', className))} label={heading} hint={hint} validationState={error ? 'error' : 'none'} validationMessage={error}>
      {children}
    </Field>
  );
}
