// Highlighter above the task table: pick a color or the eraser, then click rows to paint them.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';

export function HighlighterBar() {
  const app = useApp(), { t, fill } = useText(), { state } = app;
  useRegion('task-highlighter');
  if (!app.hasColumn('highlight')) return <div className="highlighter-bar" hidden />;
  const highlights = app.presenter.highlightsOf(), active = highlights.find(h => h.id === state.highlighter);
  const hint = state.highlighter === 'erase' ? t("Eraser active: click rows to remove their highlight. Press Esc to finish.")
    : active ? fill("Highlighter “{0}” active: click rows to color them, click again to remove the color. Press Esc to finish.", active.name)
      : highlights.length ? t("Pick a color and click the rows to highlight, or use the ● dot at the end of each row.") : t("No colors available: add them in the settings.");
  const choose = event => {
    const button = event.currentTarget, choice = button.dataset.highlighter;
    state.highlighter = state.highlighter === choice ? '' : choice;
    app.rowMarks.drawHighlighter();
    button.focus();
  };
  return (
    <div className={classes('highlighter-bar', state.highlighter && 'active')} role="toolbar" aria-label={t("Highlighter")} title={hint}>
      <span className="highlighter-label"><Icon name="highlighter" />{` ${t("Highlighter")}`}</span>
      <div className="highlighter-swatches">
        {highlights.map(h => (
          <button key={h.id} type="button" className="highlighter-swatch" data-highlighter={h.id} style={{ '--mark': h.color }} aria-pressed={String(h.id === state.highlighter)} title={h.name} onClick={choose}>
            <i aria-hidden="true" /><span>{h.name}</span>
          </button>
        ))}
        {highlights.length > 0 && (
          <button type="button" className="highlighter-swatch eraser" data-highlighter="erase" aria-pressed={String(state.highlighter === 'erase')} title={t("Remove the highlight from rows")} onClick={choose}>
            <Icon name="eraser" /><span>{t("Eraser")}</span>
          </button>
        )}
      </div>
      <span className="highlighter-hint" aria-live="polite">{hint}</span>
      <button type="button" className="unsaved-link highlighter-manage" data-manage-highlights="" onClick={() => app.settings.openSettingsTab('highlights')}>{t("Manage colors")}</button>
    </div>
  );
}
