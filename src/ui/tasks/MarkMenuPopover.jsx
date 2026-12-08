// Highlight menu of RowMarks, opened from the dot at the end of a task row. It is drawn in the body, outside the Fluent provider's
// element: the theme variables of the tables area bring the Fluent tokens and type ramp to its menu-styled items.
import { createPortal } from 'react-dom';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { AreaScope } from '../kit/AreaScope.jsx';
import { classes } from '../kit/classes.js';
import { useThemeVariables } from '../kit/useThemeVariables.js';

export function MarkMenuPopover() {
  const app = useApp(), { menu } = app.rowMarks;
  useRegion('mark-menu');
  return menu ? <AreaScope area="tables">{createPortal(<MarkMenu key={menu.key} menu={menu} />, document.body)}</AreaScope> : null;
}

function MarkMenu({ menu }) {
  const app = useApp(), { t, fill } = useText(), marks = app.rowMarks, { current } = menu, theme = useThemeVariables();
  const item = (value, label, swatch) => {
    const checked = value ? current.includes(value) : !current.length;
    return (
      <button key={value} type="button" role="menuitemcheckbox" aria-checked={String(checked)} className="mark-choice" data-mark-choice={value} onClick={() => marks.chooseMark(menu, value)}>
        {swatch}<span>{label}</span>{checked && <Icon name="check" />}
      </button>
    );
  };
  const keyDown = event => {
    if (event.key === 'Escape' || event.key === 'Tab') { event.preventDefault(); event.stopPropagation(); marks.closeMarkMenu(true); return; }
    const items = [...event.currentTarget.querySelectorAll('button')], index = items.indexOf(document.activeElement);
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    items[(next + items.length) % items.length].focus();
  };
  return (
    <div id="mark-menu" className={classes(theme, 'mark-menu')} data-task={menu.id} role="menu" aria-label={fill("Highlight {0}", menu.task.code)} onKeyDown={keyDown}>
      {app.presenter.highlightsOf().map(highlight => item(highlight.id, highlight.name, <i className="mark-swatch" style={{ '--mark': highlight.color }} />))}
      {item('', t("No highlight"), <i className="mark-swatch none" />)}
      <hr />
      <button type="button" role="menuitem" className="mark-choice" data-manage-highlights="" onClick={() => marks.manageHighlights()}><i className="mark-swatch manage" aria-hidden="true"><Icon name="gear" /></i><span>{t("Manage colors…")}</span></button>
    </div>
  );
}