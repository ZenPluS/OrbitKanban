// Properties of the selected field in the form designer: section, width, required flag, moves and removal.
import { Checkbox, Select } from '@fluentui/react-components';
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { RequiredFields } from '../../shared.js';
import { BarButton } from '../../kit/BarButton.jsx';
import { DangerButton } from '../../kit/DangerButton.jsx';
import { FieldBox } from '../../kit/FieldBox.jsx';
import { designerTypeName } from './designerTypes.js';
import { DesignerSectionOptions } from './DesignerSectionOptions.jsx';

export function DesignerFieldProperties({ session, id }) {
  const app = useApp(), { t, fill } = useText(), designer = app.formDesigner, field = session.byId.get(id), where = session.locate(id);
  const allowed = RequiredFields.canRequire(app.state.settingsDraft, 'tasks', id), required = session.required(id);
  return (
    <>
      <div className="designer-props-head"><span className="eyebrow">{t("Field properties")}</span><h3>{app.taskLayout.layoutFieldName(field)}</h3><span className="muted">{designerTypeName(app, field)}</span></div>
      <FieldBox label={t("Section")} controlId="designer-field-section">
        <Select id="designer-field-section" defaultValue={where?.section.id ?? ''} onChange={event => designer.setFieldSection(id, event.target.value)}><option value="">{t("Not on the form")}</option><DesignerSectionOptions app={app} session={session} /></Select>
      </FieldBox>
      <FieldBox label={t("Width")} controlId="designer-field-span">
        <Select id="designer-field-span" disabled={!where} defaultValue={where ? String(where.section.fields[where.fieldIndex].span) : undefined} onChange={event => designer.setFieldSpan(id, Number(event.target.value))}>
          {Array.from({ length: where?.section.columns || 1 }, (_, index) => <option value={index + 1} key={index}>{fill(index ? "{0} columns" : "1 column", index + 1)}</option>)}
        </Select>
      </FieldBox>
      <Checkbox className="designer-check" id="designer-field-required" defaultChecked={required} disabled={!allowed} label={t("Required")} onChange={event => designer.setFieldRequired(id, event.currentTarget.checked)} />
      <p className="muted designer-note">{t(!allowed ? "This field cannot be required." : required && !where ? "Required but not on the form: it will not be checked." : "Required fields must be filled in to save the task.")}</p>
      {where ? (
        <>
          <div className="designer-prop-actions">
            <BarButton id="designer-field-up" icon={<Icon name="arrow-up" />} onClick={() => designer.moveFieldBy(id, -1)}>{t("Move up")}</BarButton>
            <BarButton id="designer-field-down" icon={<Icon name="arrow-down" />} onClick={() => designer.moveFieldBy(id, 1)}>{t("Move down")}</BarButton>
          </div>
          <DangerButton id="designer-field-remove" icon={<Icon name="minus" />} onClick={() => designer.removeFieldFromForm(id)}>{t("Remove from the form")}</DangerButton>
        </>
      ) : <BarButton appearance="primary" id="designer-field-add" icon={<Icon name="plus" />} onClick={() => designer.addFieldToForm(id)}>{t("Add to the form")}</BarButton>}
    </>
  );
}