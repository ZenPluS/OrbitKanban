// Wires SortableList on a list drawn by React; move must redraw synchronously, and always sees the latest render.
import { useLayoutEffect, useRef } from 'react';
import { useApp } from '../view/AppContext.js';

export function useSortable(rowSelector, move) {
  const app = useApp(), container = useRef(null), latest = useRef(move);
  latest.current = move;
  useLayoutEffect(() => { app.sortable.sortable(container.current, rowSelector, (from, to) => latest.current(from, to)); }, [app, rowSelector]);
  return container;
}
