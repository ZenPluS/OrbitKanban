// Theme gallery and theme editor: state and actions; ThemesPanel draws them in the 'settings-themes' region.
import { Component } from '../core/Component.js';
import { ThemeCatalog, ThemeGenerator } from '../shared.js';

export class ThemeSettings extends Component {
  themeFields = [['background', "Background"], ['surface', "Surfaces"], ['text', "Text"], ['accent', "Accent"]];
  // Bumped by drawThemes so the editor starts again from the chosen theme, like the editor the markup rebuilt.
  editorGeneration = 0;
  get themePresets() { return new Map([...ThemeCatalog.defaultThemes(), ...Object.values(this.state.settingsDraft?.packThemeBases || {})].map(theme => [theme.id, theme])); }
  themeKind(theme) {
    const preset = this.themePresets.get(theme.id);
    if (!preset) return "Custom";
    const same = theme.name === preset.name && this.themeFields.every(([key]) => theme[key].toLowerCase() === preset[key].toLowerCase());
    return theme.id === 'midnight' ? same ? "Built-in" : "Modified built-in" : same ? "Repository theme" : "Modified repository theme";
  }
  chosenTheme = () => this.state.settingsDraft.themes.find(t => t.id === this.state.settingsDraft.themeId);
  drawThemeChoices() { this.app.view.refresh('settings-themes'); }
  revealChosenTheme() {
    const list = this.$('#theme-list'), chosen = list?.querySelector('.theme-choice.chosen');
    if (!chosen || !list.clientHeight) return;
    const top = chosen.offsetTop, bottom = top + chosen.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top - 6;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
  }
  async loadThemeImage(file, canvas) {
    if (!file) return false;
    const bitmap = await this.app.logo.decodeImage(file);
    try {
      if (!canvas.isConnected) return false;
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) throw new Error("The image picker is unavailable on this device.");
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      canvas.hidden = false;
      return true;
    } finally { bitmap.close(); }
  }
  // Applies colors to the chosen theme and previews them in the app at once.
  setThemeColors(theme, colors) {
    Object.assign(theme, colors);
    this.app.themePainter.paintTheme(theme);
    this.drawThemeChoices();
    this.app.settings.refreshSettingsState();
  }
  chooseTheme(id) {
    this.state.settingsDraft.themeId = id;
    this.drawThemes();
    this.app.settings.refreshSettingsState();
    document.querySelector(`#theme-list [data-theme="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }
  renameTheme(theme, name) {
    theme.name = name;
    this.drawThemeChoices();
    this.app.settings.refreshSettingsState();
  }
  resetTheme(theme) {
    Object.assign(theme, this.themePresets.get(theme.id));
    this.drawThemes();
    this.app.settings.refreshSettingsState();
  }
  deleteTheme(theme) {
    if (this.state.settingsDraft.themes.length === 1) { this.app.notifier.notify("At least one theme must remain.", true); return; }
    this.state.settingsDraft.themes = this.state.settingsDraft.themes.filter(t => t.id !== theme.id); this.state.settingsDraft.themeId = this.state.settingsDraft.themes[0].id; this.drawThemes();
    this.app.settings.refreshSettingsState();
  }
  // Generates the four colors from the image and returns the text that reports them.
  async applyThemeImage(theme, file, canvas) {
    if (!await this.loadThemeImage(file, canvas)) return null;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error("Cannot extract a palette from this image.");
    const palette = ThemeGenerator.themeFromImage(context.getImageData(0, 0, canvas.width, canvas.height).data);
    this.setThemeColors(theme, Object.fromEntries(this.themeFields.map(([key]) => [key, palette[key]])));
    const contrastNote = palette.adjusted.length
      ? this.app.transfer.fillText("Adjusted as little as possible for WCAG AA contrast: {0}.", palette.adjusted.map(role => this.t(this.themeFields.find(([key]) => key === role)[1]).toLowerCase()).join(', '))
      : this.t("The extracted colors already meet WCAG AA contrast.");
    return `${file.name} — ${this.t("four colors assigned automatically.")} ${palette.colorCount < 4 ? this.t("The image has few distinct colors: some roles share the same color.") + ' ' : ''}${contrastNote} ${this.t("Click “Save settings” to keep them.")}`;
  }
  // Assigns the color under the pointer to the chosen role and returns the text that reports it.
  pickImageColor(theme, canvas, event, key) {
    const bounds = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(canvas.width - 1, Math.floor((event.clientX - bounds.left) * canvas.width / bounds.width)));
    const y = Math.max(0, Math.min(canvas.height - 1, Math.floor((event.clientY - bounds.top) * canvas.height / bounds.height)));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error("Cannot read the image color.");
    const pixel = context.getImageData(x, y, 1, 1).data;
    const color = '#' + [...pixel].slice(0, 3).map(value => value.toString(16).padStart(2, '0')).join('');
    this.setThemeColors(theme, { [key]: color });
    return `${this.t(this.themeFields.find(([field]) => field === key)[1])}: ${color}`;
  }
  drawThemes() {
    this.app.colorPicker.closeColorPicker();
    this.editorGeneration++;
    this.app.themePainter.paintTheme(this.chosenTheme());
    this.drawThemeChoices();
    this.revealChosenTheme();
  }
}
