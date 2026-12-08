// Themes panel: gallery search, theme creation, the gallery and the editor of the chosen theme.
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Select } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { ColorControl } from '../kit/ColorControl.jsx';
import { DangerButton } from '../kit/DangerButton.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { FileButton } from '../kit/FileButton.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { classes } from '../kit/classes.js';

function ThemeChoice({ theme, chosen }) {
  const { themes } = useApp(), { t } = useText();
  const mock = Object.fromEntries(themes.themeFields.map(([key]) => [`--mock-${key}`, theme[key]]));
  return (
    <button type="button" className={classes('theme-choice', chosen && 'chosen')} data-theme={theme.id} aria-pressed={chosen} title={theme.name} onClick={() => themes.chooseTheme(theme.id)}>
      <span className="theme-mock" style={mock} aria-hidden="true"><span className="theme-mock-card"><span className="theme-mock-line" /><span className="theme-mock-pill" /></span></span>
      <span className="theme-choice-info">
        <span className="theme-choice-name">{theme.name}</span>
        <span className="theme-kind">{t(themes.themeKind(theme))}</span>
        <span className="theme-swatches">{themes.themeFields.map(([key, label]) => <i key={key} style={{ background: theme[key] }} title={`${t(label)}: ${theme[key]}`} role="img" aria-label={`${t(label)}: ${theme[key]}`} />)}</span>
      </span>
      {chosen && <span className="theme-check" aria-hidden="true"><Icon name="check" /></span>}
    </button>
  );
}

// Rebuilt from the chosen theme whenever the themes are drawn again; the loaded image stays only in its canvas.
function ThemeEditor({ theme }) {
  const app = useApp(), { themes } = app, { t } = useText();
  const [loading, setLoading] = useState(false), [result, setResult] = useState(null);
  const canvas = useRef(null), target = useRef(null);
  const loadImage = app.notifier.action(async event => {
    const input = event.target, file = input.files[0];
    if (!file) return;
    flushSync(() => { setLoading(true); setResult(t("Loading image…")); });
    try {
      const text = await themes.applyThemeImage(theme, file, canvas.current);
      if (text !== null) flushSync(() => setResult(text));
    } catch (error) {
      flushSync(() => setResult(t(error.message)));
      throw error;
    } finally { flushSync(() => setLoading(false)); input.value = ''; }
  });
  const pickColor = app.notifier.action(event => setResult(themes.pickImageColor(theme, canvas.current, event, target.current.value)));
  return (
    <div className="theme-edit">
      <h3 className="theme-edit-title">{t("Edit theme")}</h3>
      <FieldBox label={t("Theme name")} controlId="theme-name"><TextInput id="theme-name" autoComplete="off" value={theme.name} onChange={event => themes.renameTheme(theme, event.target.value)} /></FieldBox>
      <div className="theme-colors">{themes.themeFields.map(([key, label]) => (
        <div className="theme-color-field" key={key}><span>{t(label)}</span><ColorControl color={theme[key]} label={t(label)} showValue data-theme-color={key} onColor={color => themes.setThemeColors(theme, { [key]: color })} /></div>
      ))}</div>
      <div className="image-picker">
        <FieldBox label={t("Generate 4 colors from an image")} labelId="theme-image-label" controlId="theme-image-file-button">
          <FileButton id="theme-image-file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp" disabled={loading} labelId="theme-image-label" icon={<Icon name="import" />} onChange={loadImage}>{t("Choose image…")}</FileButton>
        </FieldBox>
        <p className="muted">{t("Upload an image: background, surfaces, text and accent are extracted and assigned automatically. You can then adjust them with the color controls. Transparency is shown on white. Colors are adjusted as little as possible to meet WCAG AA contrast.")}</p>
        {/* loadThemeImage shows the canvas once an image is drawn in it. */}
        <canvas id="theme-image-canvas" ref={canvas} hidden role="img" aria-label={t("Image used to automatically generate the four theme colors")} onClick={pickColor} />
        <FieldBox label={t("Optional adjustment: color to sample with a click")} controlId="theme-image-target"><Select id="theme-image-target" ref={target}>{themes.themeFields.map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</Select></FieldBox>
        <output id="theme-image-result" aria-live="polite">{result ?? t("The image stays local and is not saved: only colors are stored in the theme.")}</output>
      </div>
      <small className="muted">{t("Live preview: the theme is applied to the app immediately. Save settings to keep it, otherwise the previous one remains.")}</small>
      {themes.themePresets.has(theme.id)
        ? <BarButton id="reset-theme" className="theme-edit-action" icon={<Icon name="reset" />} onClick={() => themes.resetTheme(theme)}>{t("Restore theme preset")}</BarButton>
        : <DangerButton id="delete-theme" className="theme-edit-action" onClick={() => themes.deleteTheme(theme)}>{t("Delete theme")}</DangerButton>}
    </div>
  );
}

function ThemeGallery() {
  const { state } = useApp(), { t } = useText();
  const query = state.themeQuery.trim().toLocaleLowerCase();
  const list = state.settingsDraft.themes.filter(theme => !query || theme.name.toLocaleLowerCase().includes(query));
  return list.length ? list.map(theme => <ThemeChoice key={theme.id} theme={theme} chosen={theme.id === state.settingsDraft.themeId} />) : <p className="theme-empty">{t("No theme matches your search.")}</p>;
}

export function ThemesPanel() {
  const app = useApp(), { state, settingsView, themes } = app, { t } = useText();
  useRegion('settings-themes');
  // The search box keeps what is typed; creating a theme clears it in place.
  const [query] = useState(() => state.themeQuery);
  const draft = state.settingsDraft, theme = themes.chosenTheme(), searched = state.themeQuery.trim().toLocaleLowerCase();
  const count = app.plural(draft.themes.length, 'theme');
  return (
    <section className="panel settings-section" id="themes-panel">
      <div className="themes-heading">
        <div><h2>{t("Themes & atmosphere")}</h2><p className="section-description">{t("Choose a palette or create your own.")}</p></div>
        <BarButton id="add-theme" icon={<Icon name="plus" />} onClick={settingsView.addTheme}>{t("Create theme")}</BarButton>
      </div>
      <div className="themes-layout">
        <div className="theme-browser">
          <div className="theme-toolbar">
            <TextInput className="theme-search-field" type="search" id="theme-search" placeholder={t("Search themes…")} aria-label={t("Search themes")} autoComplete="off" spellCheck="false" defaultValue={query} contentBefore={<Icon name="search" />} onInput={settingsView.searchThemes} />
            <span className="theme-count" id="theme-count" aria-live="polite">{searched ? `${draft.themes.filter(item => item.name.toLocaleLowerCase().includes(searched)).length} / ${count}` : count}</span>
          </div>
          <div className="theme-gallery" id="theme-list"><ThemeGallery /></div>
        </div>
        <div className="theme-editor-panel" id="theme-editor">{theme && <ThemeEditor key={themes.editorGeneration} theme={theme} />}</div>
      </div>
    </section>
  );
}
