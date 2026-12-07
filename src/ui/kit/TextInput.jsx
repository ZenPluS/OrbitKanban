// Fluent's Input with an uncontrolled native value. Fluent keeps the value of its Input in React state, while the forms of the app
// read, write and reset their inputs directly (FormData on save, code pickers, imports), so here the <input> owns its value and
// every other part (look, Field label, required and error attributes) is Fluent's own, composed from its public hooks.
import { forwardRef } from 'react';
import { renderInput_unstable, useInput_unstable, useInputStyles_unstable } from '@fluentui/react-components';

export const TextInput = forwardRef(function TextInput(props, ref) {
  const state = useInput_unstable(props, ref), { value, defaultValue, onChange } = props;
  state.input.value = value;
  state.input.defaultValue = value === undefined ? defaultValue : undefined;
  state.input.onChange = onChange ? event => onChange(event, { value: event.target.value }) : undefined;
  useInputStyles_unstable(state);
  return renderInput_unstable(state);
});
