// Highlighter above the task table: pick a color or the eraser, then click rows to paint them.
import { Link, ToggleButton, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';

// Fluent's circular toggle chips, tinted with the color they paint (--mark) so the active one reads at a glance.
const tint = share => `color-mix(in srgb, var(--mark) ${share}%, ${tokens.colorNeutralBackground1})`;
const useStyles = makeStyles({
  swatch: { columnGap: '6px', whiteSpace: 'nowrap', minWidth: 'auto' },
  pressed: {
    backgroundColor: tint(22), borderColor: 'var(--mark)', color: tokens.colorNeutralForeground1, fontWeight: tokens.fontWeightSemibold,
    ':hover': { backgroundColor: tint(30), borderColor: 'var(--mark)', color: tokens.colorNeutralForeground1 },
    ':hover:active': { backgroundColor: tint(36), borderColor: 'var(--mark)', color: tokens.colorNeutralForeground1 }
  },
  eraser: { borderStyle: 'dashed' }
});

export function HighlighterBar() {
  const app = useApp(), { t, fill } = useText(), { state } = app, styles = useStyles();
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
  const swatch = (id, extra) => mergeClasses('highlighter-swatch', styles.swatch, extra, state.highlighter === id && styles.pressed);
  return (
    <div className={classes('highlighter-bar', state.highlighter && 'active')} role="toolbar" aria-label={t("Highlighter")} title={hint}>
      <span className="highlighter-label"><Icon name="highlighter" />{` ${t("Highlighter")}`}</span>
      <div className="highlighter-swatches">
        {highlights.map(h => (
          <ToggleButton key={h.id} type="button" size="small" shape="circular" className={swatch(h.id)} data-highlighter={h.id} style={{ '--mark': h.color }} checked={h.id === state.highlighter} title={h.name} icon={<i className="highlighter-dot" aria-hidden="true" />} onClick={choose}>
            {h.name}
          </ToggleButton>
        ))}
        {highlights.length > 0 && (
          <ToggleButton type="button" size="small" shape="circular" className={swatch('erase', styles.eraser)} data-highlighter="erase" checked={state.highlighter === 'erase'} title={t("Remove the highlight from rows")} icon={<Icon name="eraser" />} onClick={choose}>
            {t("Eraser")}
          </ToggleButton>
        )}
      </div>
      <span className="highlighter-hint" aria-live="polite">{hint}</span>
      <Link as="button" type="button" appearance="subtle" className="highlighter-manage" data-manage-highlights="" onClick={() => app.settings.openSettingsTab('highlights')}>{t("Manage colors")}</Link>
    </div>
  );
}