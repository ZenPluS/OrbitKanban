// Gives every interface component the application controllers and lets a component redraw with a named region.
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';
import { Translator } from '../shared.js';

export const AppContext = createContext(null);

export const useApp = () => useContext(AppContext);

// Regions redraw part of the interface synchronously without rendering every view again.
export function useRegion(name) {
  const view = useContext(AppContext).view;
  const subscribe = useCallback(listener => view.subscribe(name, listener), [view, name]);
  return useSyncExternalStore(subscribe, () => view.version(name));
}

// Before the first workspace load the language is unknown, so the frame keeps the English source texts.
const SOURCE_TEXT = { t: text => text, term: text => text, fill: Translator.format, ui: (strings, ...values) => String.raw({ raw: strings }, ...values) };

// t translates a text node or an attribute, ui a text with values that stay untranslated, fill a phrase with {0} placeholders.
export function useText() {
  const app = useContext(AppContext);
  return app.state.data ? { t: app.t, term: app.term, fill: app.transfer.fillText, ui: app.ui } : SOURCE_TEXT;
}
