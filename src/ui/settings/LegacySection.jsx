// Settings panel whose controller still writes its markup: drawn once per page, then filled and wired by that controller.
import { createElement, useState } from 'react';

const PROPS = { class: 'className', for: 'htmlFor' };

export function LegacySection({ markup }) {
  // The snapshot keeps the markup constant, so later redraws never undo what the controller changed in place.
  const [props] = useState(() => {
    const template = document.createElement('template');
    template.innerHTML = markup;
    const root = template.content.firstElementChild;
    const attributes = Object.fromEntries([...root.attributes].map(({ name, value }) => [PROPS[name] || name, name === 'hidden' || value]));
    return { type: root.localName, ...attributes, dangerouslySetInnerHTML: { __html: root.innerHTML } };
  });
  const { type, ...rest } = props;
  return createElement(type, rest);
}
