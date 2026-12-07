// React root of the interface: full redraws and named regions are committed synchronously, like the markup they replace.
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { AppContext } from './AppContext.js';
import { AppView } from '../layout/AppView.jsx';

export class ViewRoot {
  #root = null;
  #revision = 0;
  #versions = new Map();
  #listeners = new Map();
  constructor(app) {
    this.app = app;
  }
  // Elements drawn by React are redrawn by it and must not be replaced as markup.
  owns = node => Object.keys(node).some(key => key.startsWith('__reactFiber$'));
  get mounted() { return Boolean(this.#root); }
  mount(container) {
    this.#root = createRoot(container);
    this.update();
  }
  update() {
    if (!this.#root) return;
    const tree = createElement(AppContext.Provider, { value: this.app }, createElement(AppView, { revision: ++this.#revision }));
    flushSync(() => this.#root.render(tree));
  }
  // Markup of a component for the views that still build their content as text; never call it while React renders.
  markup(node) {
    const host = document.createElement('div'), root = createRoot(host);
    flushSync(() => root.render(createElement(AppContext.Provider, { value: this.app }, node)));
    const html = host.innerHTML;
    root.unmount();
    return html;
  }
  version = name => this.#versions.get(name) || 0;
  subscribe(name, listener) {
    if (!this.#listeners.has(name)) this.#listeners.set(name, new Set());
    this.#listeners.get(name).add(listener);
    return () => this.#listeners.get(name).delete(listener);
  }
  refresh(...names) {
    if (!this.#root) return;
    flushSync(() => {
      for (const name of names) {
        this.#versions.set(name, this.version(name) + 1);
        this.#listeners.get(name)?.forEach(listener => listener());
      }
    });
  }
}
