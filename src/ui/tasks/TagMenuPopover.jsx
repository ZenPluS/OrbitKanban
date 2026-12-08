// Popup menu of TagMenu: the tags of a task, the labels of a multiple-choice column or the tasks of a predecessor picker.
// It is drawn in the body or in the open dialog, outside the Fluent provider's element of its area: the theme variables of that
// area bring the Fluent tokens and type ramp to the popover surface and its controls.
import { createPortal } from 'react-dom';
import { Button, Checkbox } from '@fluentui/react-components';
import { ColumnSchema } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { AreaScope } from '../kit/AreaScope.jsx';
import { Pill } from '../kit/Pill.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { useThemeVariables } from '../kit/useThemeVariables.js';

export function TagMenuPopover() {
  const app = useApp(), { menu } = app.tagMenu;
  useRegion('tag-menu');
  if (!menu) return null;
  const popover = createPortal(<TagMenuForm key={menu.key} menu={menu} />, menu.container);
  return menu.container === document.body ? popover : <AreaScope area="dialogs">{popover}</AreaScope>;
}

function TagMenuForm({ menu }) {
  const app = useApp(), { t } = useText(), controller = app.tagMenu, { custom, task } = menu, theme = useThemeVariables();
  const keyDown = event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); controller.closeTagMenu(true); }
    if (event.key === 'Tab') {
      const inputs = [...event.currentTarget.querySelectorAll('input,button')], index = inputs.indexOf(document.activeElement);
      if (event.shiftKey && index === 0 || !event.shiftKey && index === inputs.length - 1) {
        event.preventDefault(); inputs[event.shiftKey ? inputs.length - 1 : 0].focus();
      }
    }
  };
  return (
    // data-task is the tags button's task id, "undefined" for the column pickers, as the menu always wrote it.
    <form id="tag-menu" className={theme} data-task={String(menu.id)} data-owner={menu.owner} role="dialog" aria-label={custom ? custom.field.name : t("Edit tags") + ': ' + task.code} onKeyDown={keyDown} onSubmit={app.notifier.action(event => controller.applyTagMenu(menu, event))}>
      {custom?.options ? <ReferenceChoices menu={menu} /> : custom ? <LabelChoices menu={menu} /> : <TagChoices menu={menu} />}
      <div className="tag-menu-actions">
        <Button size="small" data-cancel-tags="" onClick={() => controller.closeTagMenu(true)}>{t("Cancel")}</Button>
        <Button size="small" appearance="primary" type="submit" disabled={menu.busy}>{t("Apply")}</Button>
      </div>
    </form>
  );
}

// The checkbox stays a native input named tagIds inside Fluent's Checkbox: applyTagMenu reads the choices through FormData.
const Choice = ({ option, menu }) => (
  <label className="tag-choice"><Checkbox name="tagIds" value={option.id} defaultChecked={menu.initial.has(option.id)} /><Pill name={option.name} color={option.color} extra="tag-pill" /></label>
);

function TagChoices({ menu }) {
  const app = useApp(), { t } = useText(), tags = app.state.data.settings.tags || [];
  return (
    <fieldset className="field full task-tags" tabIndex={-1}>
      <legend>{t("Tags")}</legend>
      <p className="muted">{t(tags.length ? "Select one or more tags. Manage them in Settings › Tags." : "No tags available. Add them in Settings › Tags.")}</p>
      <div className="tag-options">{tags.map(tag => <Choice key={tag.id} option={tag} menu={menu} />)}</div>
    </fieldset>
  );
}

function LabelChoices({ menu }) {
  const { t } = useText(), { field } = menu.custom;
  return (
    <fieldset className="field full task-tags">
      <legend>{field.name}</legend>
      <p className="muted">{t("Select labels. Manage names and colors in the dedicated settings section.")}</p>
      <div className="tag-options">{ColumnSchema.choices(field).map(option => <Choice key={option.id} option={option} menu={menu} />)}</div>
    </fieldset>
  );
}

function ReferenceChoices({ menu }) {
  const app = useApp(), { t } = useText(), { custom, initial } = menu, searchLabel = custom.searchLabel || t("Search tasks…");
  const words = menu.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return (
    <fieldset className="field full task-tags reference-menu">
      <legend>{custom.field.name}</legend>
      <TextInput type="search" className="reference-search-field" input={{ className: 'reference-search' }} placeholder={searchLabel} aria-label={searchLabel} onInput={event => app.tagMenu.searchTagMenu(menu, event.currentTarget.value)} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} />
      <div className="tag-options reference-options">
        {custom.options.length ? custom.options.map(option => {
          const search = String(option.search ?? '');
          // option.html is trusted markup built by the picker's owner.
          return (
            <label key={option.id} className="tag-choice" data-search={search} hidden={!words.every(word => search.includes(word))}>
              <Checkbox name="tagIds" value={option.id} defaultChecked={initial.has(option.id)} />
              <span className="tag-choice-text" dangerouslySetInnerHTML={{ __html: option.html }} />
            </label>
          );
        }) : <p className="muted">{custom.emptyLabel || t("No other tasks available.")}</p>}
      </div>
    </fieldset>
  );
}