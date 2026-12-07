// Maps OrbitKanban's four-color themes to the Fluent UI 9 color and typography tokens.
import { createDarkTheme, createLightTheme, webLightTheme } from '@fluentui/react-components';
import { ColorMath, ThemeGenerator } from '../shared.js';

const BRAND_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160];
const HEX = /^#[0-9a-f]{6}$/i;

export class FluentThemeBridge {
  static ORBIT_RADIUS = { borderRadiusSmall: '4px', borderRadiusMedium: '8px', borderRadiusLarge: '10px', borderRadiusXLarge: '13px' };
  static DENSITY_FACTOR = 15 / 14;
  static CONTRAST_CHECKS = [
    ['colorNeutralForeground1', 'colorNeutralBackground1', 4.5],
    ['colorNeutralForeground1', 'colorNeutralBackground3', 4.5],
    ['colorNeutralForeground2', 'colorNeutralBackground1', 4.5],
    ['colorNeutralForeground3', 'colorNeutralBackground1', 4.5],
    ['colorNeutralForeground3', 'colorNeutralBackground3', 4.5],
    ['colorNeutralForeground4', 'colorNeutralBackground1', 4.5],
    ['colorNeutralForegroundOnBrand', 'colorBrandBackground', 4.5],
    ['colorNeutralForegroundOnBrand', 'colorBrandBackgroundHover', 4.5],
    ['colorNeutralForegroundOnBrand', 'colorBrandBackgroundPressed', 4.5],
    ['colorBrandForegroundLink', 'colorNeutralBackground1', 4.5],
    ['colorBrandForegroundLink', 'colorNeutralBackground3', 4.5],
    ['colorNeutralStrokeAccessible', 'colorNeutralBackground1', 3],
    ['colorCompoundBrandStroke', 'colorNeutralBackground1', 3],
    ['colorStrokeFocus2', 'colorNeutralBackground1', 3],
    ['colorStrokeFocus2', 'colorNeutralBackground3', 3],
    ['colorBrandBackground', 'colorNeutralBackground3', 3]
  ];
  static #cache = new Map();

  static isLight(theme) {
    const [r, g, b] = ColorMath.hexToRgb(theme.background);
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  }
  static mix(from, to, weight) {
    const a = ColorMath.hexToRgb(from), b = ColorMath.hexToRgb(to);
    return ColorMath.rgbToHex(a.map((channel, i) => channel * (1 - weight) + b[i] * weight));
  }
  static #alpha(color, opacity) {
    const [r, g, b] = ColorMath.hexToRgb(color);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  static #readable(color, against, minimum, fallback) {
    if (ColorMath.meetsContrast(color, against, minimum)) return color;
    return ColorMath.shiftToContrast(color, against, minimum) || fallback;
  }
  static brandRamp(accent) {
    const { l, c, h } = ColorMath.toOklch(accent);
    return Object.fromEntries(BRAND_STEPS.map((step, i) => {
      const lightness = 0.16 + (i / (BRAND_STEPS.length - 1)) * 0.81;
      const chroma = Math.max(0, c * (1 - Math.abs(lightness - l) * 0.9));
      return [step, ColorMath.fromOklch({ l: lightness, c: chroma, h })];
    }));
  }
  static #greyMapper(base, theme, light) {
    const grey = token => ColorMath.hexToRgb(base[token])[0];
    const background = grey('colorNeutralBackground3'), surface = grey('colorNeutralBackground1'), text = grey('colorNeutralForeground1');
    const deep = FluentThemeBridge.mix(light ? theme.text : theme.background, '#000000', 0.5);
    const anchors = (light
      ? [[0, deep], [text, theme.text], [background, theme.background], [surface, theme.surface]]
      : [[0, deep], [background, theme.background], [surface, theme.surface], [text, theme.text]]
    ).sort((a, b) => a[0] - b[0]);
    return value => {
      if (value <= anchors[0][0]) return anchors[0][1];
      for (let i = 1; i < anchors.length; i++) {
        const [to, toColor] = anchors[i], [from, fromColor] = anchors[i - 1];
        if (value <= to) return FluentThemeBridge.mix(fromColor, toColor, to === from ? 1 : (value - from) / (to - from));
      }
      return anchors[anchors.length - 1][1];
    };
  }
  static #explicitTokens(theme) {
    const { background, surface, text, accent } = theme;
    const mix = FluentThemeBridge.mix, alpha = FluentThemeBridge.#alpha, readable = FluentThemeBridge.#readable;
    const surfaces = [surface, background], onAccent = ThemeGenerator.onAccentColor(theme);
    const away = ColorMath.contrastRatio(onAccent, '#000000') >= ColorMath.contrastRatio(onAccent, '#ffffff') ? '#000000' : '#ffffff';
    const secondary = readable(mix(text, surface, 0.2), surfaces, 4.5, text);
    const muted = readable(mix(text, surface, 0.52), surfaces, 4.5, text);
    const brandText = readable(accent, surfaces, 4.5, text), brandGraphic = readable(accent, surfaces, 3, text);
    const strokeAccessible = readable(mix(surface, text, 0.45), surfaces, 3, text), middle = mix(surface, background, 0.5);
    const states = (prefix, color) => ({
      [prefix]: color, [`${prefix}Hover`]: mix(color, text, 0.06), [`${prefix}Pressed`]: mix(color, text, 0.1), [`${prefix}Selected`]: mix(color, text, 0.08)
    });
    return {
      ...states('colorNeutralBackground1', surface),
      ...states('colorNeutralBackground2', middle),
      ...states('colorNeutralBackground3', background),
      colorNeutralCardBackground: surface, colorNeutralCardBackgroundHover: mix(surface, text, 0.05),
      colorNeutralCardBackgroundPressed: mix(surface, text, 0.09), colorNeutralCardBackgroundSelected: mix(surface, accent, 0.12),
      colorNeutralBackgroundDisabled: mix(surface, background, 0.5), colorNeutralCardBackgroundDisabled: mix(surface, background, 0.5),
      colorSubtleBackgroundHover: alpha(text, 0.06), colorSubtleBackgroundPressed: alpha(text, 0.1), colorSubtleBackgroundSelected: alpha(text, 0.08),
      colorNeutralForeground1: text, colorNeutralForeground1Hover: text, colorNeutralForeground1Pressed: text, colorNeutralForeground1Selected: text,
      colorNeutralForeground2: secondary, colorNeutralForeground2Hover: text, colorNeutralForeground2Pressed: text, colorNeutralForeground2Selected: text,
      colorNeutralForeground3: muted, colorNeutralForeground3Hover: secondary, colorNeutralForeground3Pressed: secondary, colorNeutralForeground3Selected: secondary,
      colorNeutralForeground4: muted, colorNeutralForegroundDisabled: mix(text, surface, 0.62),
      colorNeutralForeground2BrandHover: brandText, colorNeutralForeground2BrandPressed: brandText, colorNeutralForeground2BrandSelected: brandText,
      colorNeutralForeground3BrandHover: brandText, colorNeutralForeground3BrandPressed: brandText, colorNeutralForeground3BrandSelected: brandText,
      colorNeutralForegroundOnBrand: onAccent,
      colorNeutralStroke1: mix(surface, text, 0.2), colorNeutralStroke1Hover: mix(surface, text, 0.3),
      colorNeutralStroke1Pressed: mix(surface, text, 0.25), colorNeutralStroke1Selected: mix(surface, text, 0.3),
      colorNeutralStroke2: mix(surface, text, 0.12), colorNeutralStroke3: mix(surface, text, 0.07), colorNeutralStrokeSubtle: mix(surface, text, 0.1),
      colorNeutralStrokeAccessible: strokeAccessible, colorNeutralStrokeAccessibleHover: mix(strokeAccessible, text, 0.3),
      colorNeutralStrokeAccessiblePressed: mix(strokeAccessible, text, 0.4), colorNeutralStrokeAccessibleSelected: brandGraphic,
      colorStrokeFocus1: background, colorStrokeFocus2: brandGraphic,
      colorBrandBackground: accent, colorBrandBackgroundHover: mix(accent, away, 0.12),
      colorBrandBackgroundPressed: mix(accent, away, 0.22), colorBrandBackgroundSelected: mix(accent, away, 0.16),
      colorCompoundBrandBackground: accent, colorCompoundBrandBackgroundHover: mix(accent, away, 0.12), colorCompoundBrandBackgroundPressed: mix(accent, away, 0.22),
      colorBrandBackgroundStatic: accent,
      colorBrandBackground2: mix(surface, accent, 0.16), colorBrandBackground2Hover: mix(surface, accent, 0.22), colorBrandBackground2Pressed: mix(surface, accent, 0.28),
      colorBrandForeground1: brandText, colorBrandForeground2: brandText, colorBrandForeground2Hover: brandText, colorBrandForeground2Pressed: brandText,
      colorBrandForegroundLink: brandText, colorBrandForegroundLinkHover: brandText, colorBrandForegroundLinkPressed: brandText, colorBrandForegroundLinkSelected: brandText,
      colorCompoundBrandForeground1: brandGraphic, colorCompoundBrandForeground1Hover: brandGraphic, colorCompoundBrandForeground1Pressed: brandGraphic,
      colorCompoundBrandStroke: brandGraphic, colorCompoundBrandStrokeHover: brandGraphic, colorCompoundBrandStrokePressed: brandGraphic,
      colorBrandStroke1: brandGraphic, colorBrandStroke2: mix(surface, accent, 0.45)
    };
  }
  static #analyze(theme) {
    const key = [theme.background, theme.surface, theme.text, theme.accent].join();
    if (FluentThemeBridge.#cache.has(key)) return FluentThemeBridge.#cache.get(key);
    if (FluentThemeBridge.#cache.size > 100) FluentThemeBridge.#cache.clear();
    const light = FluentThemeBridge.isLight(theme), ramp = FluentThemeBridge.brandRamp(theme.accent);
    const base = (light ? createLightTheme : createDarkTheme)(ramp), mapGrey = FluentThemeBridge.#greyMapper(base, theme, light), greys = {};
    for (const [token, value] of Object.entries(base)) {
      if (!token.startsWith('color') || !HEX.test(value)) continue;
      const [r, g, b] = ColorMath.hexToRgb(value);
      if (r === g && g === b) greys[token] = mapGrey(r);
    }
    const explicit = FluentThemeBridge.#explicitTokens(theme);
    const unknown = Object.keys(explicit).filter(token => !(token in base));
    if (unknown.length) throw new Error(`Unknown Fluent tokens: ${unknown.join(', ')}`);
    const result = { light, colors: { ...base, ...greys, ...explicit } };
    FluentThemeBridge.#cache.set(key, result);
    return result;
  }
  static typography(percent = 100) {
    const factor = FluentThemeBridge.DENSITY_FACTOR * percent / 100;
    return Object.fromEntries(Object.entries(webLightTheme)
      .filter(([token, value]) => /^(fontSize|lineHeight)/.test(token) && /px$/.test(value))
      .map(([token, value]) => [token, `${Math.round(parseFloat(value) * factor * 10) / 10}px`]));
  }
  static toFluentTheme(theme, { fontFamily, basePercent = 100 } = {}) {
    return {
      ...FluentThemeBridge.#analyze(theme).colors,
      ...FluentThemeBridge.typography(basePercent),
      ...FluentThemeBridge.ORBIT_RADIUS,
      ...(fontFamily ? { fontFamilyBase: fontFamily } : {})
    };
  }
  static contrastReport(theme) {
    const { colors } = FluentThemeBridge.#analyze(theme);
    return FluentThemeBridge.CONTRAST_CHECKS.map(([foreground, background, minimum]) => {
      const ratio = ColorMath.contrastRatio(colors[foreground], colors[background]);
      return { foreground, background, minimum, ratio, pass: ratio >= minimum };
    });
  }
}
