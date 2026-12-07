// Icon of the active pack, drawn like IconLibrary.icon so styles and checks see the same element.
import { IconLibrary } from '../shared.js';

export function Icon({ name, family }) {
  // Before the first workspace load the pack is not configured yet: the sprite reference stays and fills in later.
  if (!IconLibrary.configured) return <svg className="ico" aria-hidden="true" focusable="false"><use href={`#i-${name}`} /></svg>;
  const { className, family: explicit } = IconLibrary.iconClass(name, family);
  return <svg className={className} data-icon-family={explicit} aria-hidden="true" focusable="false"><use href={`#i-${name}`} /></svg>;
}
