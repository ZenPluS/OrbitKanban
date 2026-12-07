// Color controls and the state of their popup color picker, which ColorPickerPopover draws.
import { Component } from '../core/Component.js';
import { ColorMath } from '../shared.js';

export class ColorPicker extends Component {
  constructor(app) {
    super(app);
    this.positionColorPicker = this.positionColorPicker.bind(this);
  }
  // Open picker: trigger button, container (its dialog or the body), starting color, HSV value, HEX text and its validity.
  picker = null;
  #key = 0;
  colorControl(color, label, attributes, showValue = false) {
    const title = `${this.t("Color")}: ${label} (${color.toUpperCase()})`;
    return `<button type="button" class="color-control" ${attributes} value="${color}" style="--picked-color:${color}" data-color-label="${this.esc(label)}" aria-label="${this.esc(title)}" title="${this.esc(title)}" aria-haspopup="dialog" aria-expanded="false" aria-controls="color-picker"><span class="color-control-swatch" aria-hidden="true"></span>${showValue ? `<span class="color-control-value">${color.toUpperCase()}</span>` : ''}${this.ico('chevron-down')}</button>`;
  }
  updateColorControl(button, color) {
    button.value = color;
    button.style.setProperty('--picked-color', color);
    const value = button.querySelector('.color-control-value');
    if (value) value.textContent = color.toUpperCase();
    button.title = `${this.t("Color")}: ${button.dataset.colorLabel} (${color.toUpperCase()})`;
    button.setAttribute('aria-label', button.title);
  }
  closeColorPicker(accept = false, restoreFocus = false) {
    const picker = this.picker;
    if (!picker) return;
    this.picker = null;
    this.app.view.refresh('color-picker');
    picker.button.setAttribute('aria-expanded', 'false');
    if (!accept && picker.button.value !== picker.initial) {
      picker.button.value = picker.initial;
      picker.button.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (restoreFocus && picker.button.isConnected) picker.button.focus({ preventScroll: true });
  }
  positionColorPicker() {
    if (!this.picker?.menu) return;
    const { button, menu } = this.picker, rect = button.getBoundingClientRect();
    const below = rect.bottom + 6, above = rect.top - menu.offsetHeight - 6;
    menu.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - menu.offsetWidth - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(below + menu.offsetHeight <= innerHeight - 8 ? below : above, innerHeight - menu.offsetHeight - 8))}px`;
  }
  openColorPicker(button) {
    const same = this.picker?.button === button;
    this.closeColorPicker();
    this.app.tagMenu.closeTagMenu(); this.app.rowMarks.closeMarkMenu();
    if (same) return;
    const settings = this.state.view === 4 && this.state.settingsDraft ? this.state.settingsDraft : this.state.data.settings;
    const initial = button.value, theme = settings.themes.find(theme => theme.id === settings.themeId) || settings.themes[0];
    // Keep the picker legible while previewing potentially low-contrast theme colors.
    const style = getComputedStyle(document.documentElement);
    const themeColors = Object.fromEntries(['background', 'surface', 'text', 'accent', 'muted', 'border', 'on-accent'].map(name => [`--${name}`, style.getPropertyValue(`--${name}`)]));
    const swatches = [...new Set([theme.background, theme.surface, theme.text, theme.accent, ...this.app.optionLists.highlightPalette].map(color => color.toLowerCase()))];
    const picker = this.picker = { key: ++this.#key, button, initial, container: button.closest('dialog') || document.body, hsv: ColorMath.hexToHsv(initial), text: '', invalid: false, themeColors, swatches, menu: null };
    this.app.view.refresh('color-picker');
    picker.menu = document.getElementById('color-picker');
    this.#update();
    if (this.picker !== picker) return;
    picker.menu.showPopover();
    button.setAttribute('aria-expanded', 'true');
    this.positionColorPicker();
    const hex = picker.menu.querySelector('#color-hex');
    hex.focus({ preventScroll: true }); hex.select();
  }
  // Draws the current value and previews it on the trigger button, which reports it to its owner as an input event.
  #update(fromText = false) {
    const picker = this.picker, color = ColorMath.hsvToHex(picker.hsv);
    if (!fromText) picker.text = color.toUpperCase();
    picker.invalid = false;
    this.app.view.refresh('color-picker');
    if (picker.button.value !== color) {
      picker.button.value = color;
      picker.button.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  #choose(next) {
    this.picker.hsv = { ...next, h: next.s ? next.h : this.picker.hsv.h };
  }
  // Actions of ColorPickerPopover.
  enterHex(text) {
    const value = text.trim();
    this.picker.text = text;
    if (!/^#?(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
      this.picker.invalid = true;
      this.app.view.refresh('color-picker');
      this.positionColorPicker();
      return;
    }
    this.#choose(ColorMath.hexToHsv(value.startsWith('#') ? value : '#' + value));
    this.#update(true);
  }
  chooseColor(color) {
    this.#choose(ColorMath.hexToHsv(color));
    this.#update();
  }
  slideColor(key, value) {
    this.picker.hsv[key] = Number(value);
    this.#update();
  }
  // Saturation and brightness from a pointer position on the color plane.
  dragColor(plane, event) {
    const bounds = plane.getBoundingClientRect(), clamp = value => Math.max(0, Math.min(1, value)), { hsv } = this.picker;
    hsv.s = clamp((event.clientX - bounds.left) / bounds.width) * 100;
    hsv.v = (1 - clamp((event.clientY - bounds.top) / bounds.height)) * 100;
    this.#update();
  }
  applyColor() {
    if (this.picker.invalid) { this.picker.menu.querySelector('#color-hex').focus(); return; }
    this.closeColorPicker(true, true);
  }
  install() {
    document.addEventListener('pointerdown', event => {
      if (this.picker && !this.picker.menu?.contains(event.target) && !event.target.closest('.color-control')) this.closeColorPicker();
    }, true);
    window.addEventListener('scroll', event => {
      if (this.picker && !this.picker.menu?.contains(event.target)) this.positionColorPicker();
    }, true);
    window.addEventListener('resize', this.positionColorPicker);
  }
}
