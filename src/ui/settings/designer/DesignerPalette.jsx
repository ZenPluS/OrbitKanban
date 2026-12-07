// Field list of the form designer: search, "not on the form" filter, the fields with their state and the section components.
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { classes } from '../../kit/classes.js';
import { designerTypeName } from './designerTypes.js';

const TYPE_ICONS = { text: <b>Abc</b>, richtext: <b>¶</b>, number: <b>123</b>, date: 'calendar', select: 'chevron-down', multiselect: 'tag', url: 'external', platform: 'link', effort: 'clock', boolean: 'check', parent: 'arrow-up', child: 'arrow-down', matches: 'link', attachments: 'paperclip' };

export function DesignerPalette({ session }) {
  const app = useApp(), { t, fill } = useText(), designer = app.formDesigner;
  const placed = session.placedIds(), needle = session.paletteQuery.trim().toLocaleLowerCase(), { selection } = session;
  const shown = session.fields.filter(field => (!session.unusedOnly || !placed.has(field.id)) && (!needle || app.taskLayout.layoutFieldName(field).toLocaleLowerCase().includes(needle)));
  return (
    <aside className="designer-palette" aria-labelledby="designer-fields-title">
      <div className="designer-palette-head"><h3 id="designer-fields-title">{t("Fields")}</h3><span className="tiny-count" id="designer-field-count">{`${placed.size}/${session.fields.length}`}</span></div>
      <label className="designer-search"><span aria-hidden="true"><Icon name="search" /></span><input type="search" id="designer-search" placeholder={t("Search fields…")} aria-label={t("Search fields…")} autoComplete="off" spellCheck={false} onChange={event => designer.filterPalette(event.target.value)} /></label>
      <label className="toggle-label"><input type="checkbox" id="designer-unused" onChange={event => designer.showUnusedOnly(event.target.checked)} />{` ${t("Only fields not on the form")}`}</label>
      <ul className="designer-field-list" id="designer-fields" aria-labelledby="designer-fields-title">
        {shown.length ? shown.map(field => <PaletteField key={field.id} field={field} placed={placed.has(field.id)} required={session.required(field.id)} selected={selection.type === 'field' && selection.id === field.id} />)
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

function PaletteField({ field, placed, required, selected }) {
  const app = useApp(), { t } = useText(), warn = required && !placed, typeName = designerTypeName(app, field), icon = TYPE_ICONS[field.type] || 'list';
  return (
    <li>
      <button type="button" className={classes('designer-palette-field', placed && 'is-placed', selected && 'is-selected')} data-palette-field={field.id} aria-pressed={selected ? 'true' : 'false'} title={placed ? t("On the form: click to select it") : t("Drag onto the form or press Enter to add it")}>
        <span className="designer-type" title={typeName}>{typeof icon === 'string' ? <Icon name={icon} /> : icon}</span>
        <span className="designer-palette-name">{app.taskLayout.layoutFieldName(field)}{required && <i className="required-mark" aria-hidden="true">*</i>}<small>{typeName}{required ? ` · ${t("Required")}` : ''}</small></span>
        <span className={classes('designer-palette-state', warn && 'is-warning')} title={warn ? t("Required but not on the form: it will not be checked.") : ''}>
          {warn ? <Icon name="warning" /> : placed && <Icon name="check" />}<span className="sr-only">{t(placed ? "On the form" : "Not on the form")}</span>
        </span>
      </button>
    </li>
  );
}
