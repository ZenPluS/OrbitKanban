// One field of the designer field list: type icon, name, required mark and whether it is on the form.
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { classes } from '../../kit/classes.js';
import { designerTypeName } from './designerTypes.js';

const TYPE_ICONS = { text: <b>Abc</b>, richtext: <b>¶</b>, number: <b>123</b>, date: 'calendar', select: 'chevron-down', multiselect: 'tag', url: 'external', platform: 'link', effort: 'clock', boolean: 'check', parent: 'arrow-up', child: 'arrow-down', matches: 'link', attachments: 'paperclip' };

export function DesignerPaletteField({ field, placed, required, selected }) {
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
