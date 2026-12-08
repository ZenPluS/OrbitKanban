// Popup color picker of ColorPicker, drawn into the open dialog of its button or into the body so it stays in the top layer.
// Outside the Fluent provider's element, it takes the theme variables of its area with the tokens frozen when it opened: a theme
// previewed while its colors are picked never makes the picker itself illegible.
import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@fluentui/react-components';
import { ColorMath } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { AreaScope } from '../kit/AreaScope.jsx';
import { classes } from '../kit/classes.js';
import { TextInput } from '../kit/TextInput.jsx';
import { useThemeVariables } from '../kit/useThemeVariables.js';

export function ColorPickerPopover() {
  const app = useApp(), { picker } = app.colorPicker;
  useRegion('color-picker');
  if (!picker) return null;
  return <AreaScope area={picker.container === document.body ? 'base' : 'dialogs'} frozen={picker.fluentTheme}>{createPortal(<ColorPickerForm key={picker.key} picker={picker} />, picker.container)}</AreaScope>;
}

function ColorPickerForm({ picker }) {
  const app = useApp(), { t } = useText(), controller = app.colorPicker, menu = useRef(null), dragging = useRef(null), theme = useThemeVariables();
  const { hsv, invalid } = picker, color = ColorMath.hsvToHex(hsv), pureHue = ColorMath.hsvToHex({ h: hsv.h, s: 100, v: 100 });
  // The sliders and the HEX field hold their values as DOM properties, as the picker always set them; typed HEX text is kept.
  useLayoutEffect(() => {
    for (const [id, value] of [['hue', hsv.h], ['s', hsv.s], ['v', hsv.v]]) menu.current.querySelector(`#color-${id}`).value = Math.round(value);
    const hex = menu.current.querySelector('#color-hex');
    if (hex.value !== picker.text) hex.value = picker.text;
  });
  const keyDown = event => {
    event.stopPropagation();
    if (event.key === 'Escape') { event.preventDefault(); controller.closeColorPicker(false, true); }
    if (event.key === 'Tab') {
      const inputs = [...event.currentTarget.querySelectorAll('button:not(:disabled), input')], index = inputs.indexOf(document.activeElement);
      if (event.shiftKey && index === 0 || !event.shiftKey && index === inputs.length - 1) {
        event.preventDefault(); inputs[event.shiftKey ? inputs.length - 1 : 0].focus();
      }
    }
  };
  const submit = event => { event.preventDefault(); controller.applyColor(); };
  const cancel = () => controller.closeColorPicker(false, true);
  const pointerDown = event => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    dragging.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    controller.dragColor(event.currentTarget, event);
  };
  const pointerMove = event => { if (event.pointerId === dragging.current) controller.dragColor(event.currentTarget, event); };
  const pointerUp = event => {
    if (event.pointerId !== dragging.current) return;
    const plane = event.currentTarget;
    controller.dragColor(plane, event);
    plane.releasePointerCapture(event.pointerId);
    dragging.current = null;
  };
  const release = () => { dragging.current = null; };
  const output = (id, value, unit) => <output id={`color-${id}-value`}>{`${Math.round(value)}${unit}`}</output>;
  return (
    <form ref={menu} id="color-picker" className={classes(theme, 'color-picker')} popover="manual" role="dialog" aria-labelledby="color-picker-title" style={{ '--picked-color': color }} onKeyDown={keyDown} onSubmit={submit}>
      <div className="color-picker-heading">
        <div><small>{t("Choose color")}</small><h3 id="color-picker-title">{picker.button.dataset.colorLabel}</h3></div>
        <Button appearance="subtle" size="small" data-color-cancel="" aria-label={t("Close")} title={t("Close")} icon={<Icon name="close" />} onClick={cancel} />
      </div>
      <div className="color-plane" role="img" aria-label={t("Drag to adjust saturation and brightness, or use the sliders below.")} style={{ backgroundColor: pureHue, '--color-s': `${hsv.s}%`, '--color-v': `${100 - hsv.v}%` }}
        onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onLostPointerCapture={release} onPointerCancel={release}>
        <span className="color-plane-thumb" />
      </div>
      <label className="color-slider-label" htmlFor="color-hue"><span>{t("Hue")}</span>{output('hue', hsv.h, '\u00b0')}</label>
      <input id="color-hue" className="color-slider color-hue" type="range" min="0" max="360" step="1" onInput={event => controller.slideColor('h', event.currentTarget.value)} />
      <div className="color-picker-channels">
        {[['s', "Saturation", { backgroundImage: `linear-gradient(to right, #fff, ${pureHue})` }], ['v', "Brightness", { backgroundImage: `linear-gradient(to right, #000, ${ColorMath.hsvToHex({ ...hsv, v: 100 })})` }]].map(([key, label, style]) => (
          <div key={key}>
            <label className="color-slider-label" htmlFor={`color-${key}`}><span>{t(label)}</span>{output(key, hsv[key], '%')}</label>
            <input id={`color-${key}`} className="color-slider" type="range" min="0" max="100" step="1" style={style} onInput={event => controller.slideColor(key, event.currentTarget.value)} />
          </div>
        ))}
      </div>
      <div className="color-picker-entry">
        <button type="button" className="color-original" style={{ '--picked-color': picker.initial }} title={t("Restore original color")} aria-label={t("Restore original color")} onClick={() => controller.chooseColor(picker.initial)} />
        <label className="color-hex-field" htmlFor="color-hex"><span>{t("HEX")}</span><TextInput id="color-hex" maxLength={7} spellCheck="false" autoComplete="off" aria-describedby="color-error" aria-invalid={String(invalid)} onInput={event => controller.enterHex(event.currentTarget.value)} /></label>
      </div>
      <p id="color-error" className="color-error" aria-live="polite" hidden={!invalid}>{t("Enter a HEX color with 3 or 6 digits, for example #A392FF.")}</p>
      <div className="color-picker-swatches" role="group" aria-label={t("Theme colors and presets")}>
        {picker.swatches.map(swatch => <button key={swatch} type="button" className="color-preset" data-color-preset={swatch} style={{ '--picked-color': swatch }} aria-label={swatch.toUpperCase()} title={swatch.toUpperCase()} aria-pressed={String(swatch === color)} onClick={() => controller.chooseColor(swatch)} />)}
      </div>
      <div className="color-picker-actions">
        <Button size="small" data-color-cancel="" onClick={cancel}>{t("Cancel")}</Button>
        <Button size="small" appearance="primary" type="submit" disabled={invalid}>{t("Apply")}</Button>
      </div>
    </form>
  );
}
