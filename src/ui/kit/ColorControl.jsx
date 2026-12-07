// Color button that opens the shared color picker; the picker reports every change, and a cancel, as an input event on the button.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function ColorControl({ color, label, showValue = false, onColor, ...attributes }) {
  const app = useApp(), { t } = useText(), title = `${t("Color")}: ${label} (${color.toUpperCase()})`;
  return (
    <button type="button" className="color-control" {...attributes} value={color} style={{ '--picked-color': color }} data-color-label={label} aria-label={title} title={title} aria-haspopup="dialog" aria-expanded="false" aria-controls="color-picker"
      onClick={event => app.colorPicker.openColorPicker(event.currentTarget)} onInput={event => onColor(event.currentTarget.value, event.currentTarget)}>
      <span className="color-control-swatch" aria-hidden="true" />
      {showValue && <span className="color-control-value">{color.toUpperCase()}</span>}
      <Icon name="chevron-down" />
    </button>
  );
}
