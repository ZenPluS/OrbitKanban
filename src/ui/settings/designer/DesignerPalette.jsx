// Field list of the form designer: search, "not on the form" filter, the fields with their state and the section components.
import { Checkbox } from '@fluentui/react-components';
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { TextInput } from '../../kit/TextInput.jsx';
import { DesignerPaletteField } from './DesignerPaletteField.jsx';

export function DesignerPalette({ session }) {
  const app = useApp(), { t, fill } = useText(), designer = app.formDesigner;
  const placed = session.placedIds(), needle = session.paletteQuery.trim().toLocaleLowerCase(), { selection } = session;
  const shown = session.fields.filter(field => (!session.unusedOnly || !placed.has(field.id)) && (!needle || app.taskLayout.layoutFieldName(field).toLocaleLowerCase().includes(needle)));
  return (
    <aside className="designer-palette" aria-labelledby="designer-fields-title">
      <div className="designer-palette-head"><h3 id="designer-fields-title">{t("Fields")}</h3><span className="tiny-count" id="designer-field-count">{`${placed.size}/${session.fields.length}`}</span></div>
      <TextInput className="designer-search" type="search" id="designer-search" placeholder={t("Search fields…")} aria-label={t("Search fields…")} autoComplete="off" spellCheck="false" defaultValue={session.paletteQuery} contentBefore={<Icon name="search" />}
        onInput={event => designer.filterPalette(event.currentTarget.value)} />
      <Checkbox className="designer-unused" id="designer-unused" defaultChecked={session.unusedOnly} label={t("Only fields not on the form")} onChange={event => designer.showUnusedOnly(event.currentTarget.checked)} />
      <ul className="designer-field-list" id="designer-fields" aria-labelledby="designer-fields-title">
        {shown.length ? shown.map(field => <DesignerPaletteField key={field.id} field={field} placed={placed.has(field.id)} required={session.required(field.id)} selected={selection.type === 'field' && selection.id === field.id} />)
          : <li className="muted designer-palette-empty">{t(needle ? "No results." : "All fields are on the form.")}</li>}
      </ul>
      <h3>{t("Components")}</h3>
      <div className="designer-components">
        {[1, 2, 3, 4].map(count => (
          <button type="button" className="designer-component" data-add-section={count} key={count}>
            <span className="designer-component-icon" aria-hidden="true">{Array.from({ length: count }, (_, index) => <i key={index} />)}</span>{fill(count === 1 ? "Section with 1 column" : "Section with {0} columns", count)}
          </button>
        ))}
      </div>
      <p className="muted designer-hint">{t("Drag fields and sections onto the form. With the keyboard: Enter adds the field to the selected section, the arrow keys move the selected item and Delete removes it.")}</p>
    </aside>
  );
}
