// Portal code typed in the open form, shared with the fields that preview links built from it.
import { createContext, useContext, useSyncExternalStore } from 'react';

export const FormCodeContext = createContext(null);

export function createCodeStore(value) {
  const listeners = new Set();
  return {
    get: () => value,
    set(next) {
      value = next;
      listeners.forEach(listener => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
}

const NO_CODE = { get: () => undefined, subscribe: () => () => {} };

// The current portal code, or undefined when the form has no code field.
export function useFormCode() {
  const store = useContext(FormCodeContext) || NO_CODE;
  return useSyncExternalStore(store.subscribe, store.get);
}
