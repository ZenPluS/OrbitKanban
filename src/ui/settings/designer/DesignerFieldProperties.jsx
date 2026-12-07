// Properties of the selected field in the form designer: section, width, required flag, moves and removal.
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { RequiredFields } from '../../shared.js';
import { designerTypeName } from './designerTypes.js';
import { DesignerSectionOptions } from './DesignerSectionOptions.jsx';

export function DesignerFieldProperties({ session, id }) {
  const app = useApp(), { t, fill } = useText(), designer = app.formDesigner, field = session.byId.get(id), where = session.locate(id);
  const allowed = RequiredFields.canRequire(app.state.settingsDraft, 'tasks', id), required = session.required(id);
  return (
    <>
      <div className="designer-props-head"><span className="eyebrow">{t("Field properties")}</span><h3>{app.taskLayout.layoutFieldName(field)}</h3><span className="muted">{designerTypeName(app, field)}</span></div>
      <label className="field">{t("Section")}<select id="designer-field-section" defaultValue={where?.section.id} onChange={event => designer.setFieldSection(id, event.target.value)}><option value="">{t("Not on the form")}</option><DesignerSectionOptions app={app} session={session} /></select></label>
      <label className="field">{t("Width")}<select id="designer-field-span" disabled={!where} defaultValue={where ? String(where.section.fields[where.fieldIndex].span) : undefined} onChange={event => designer.setFieldSpan(id, Number(event.target.value))}>
        {Array.from({ length: where?.section.columns || 1 }, (_, index) => <option value={index + 1} key={index}>{fill(index ? "{0} columns" : "1 column", index + 1)}</option>)}
      </select></label>
      <label className="checkbox-field designer-check"><input type="checkbox" id="designer-field-required" defaultChecked={required} disabled={!allowed} onChange={event => designer.setFieldRequired(id, event.target.checked)} />{` ${t("Required")}`}</label>
      <p className="muted designer-note">{t(!allowed ? "This field cannot be required." : required && !where ? "Required but not on the form: it will not be checked." : "Required fields must be filled in to save the task.")}</p>
      {where ? (
        <>
          <div className="designer-prop-actions">
            <button type="button" className="button small" id="designer-field-up" onClick={() => designer.moveFieldBy(id, -1)}><Icon name="arrow-up" />{t("Move up")}</button>
            <button type="button" className="button small" id="designer-field-down" onClick={() => designer.moveFieldBy(id, 1)}><Icon name="arrow-down" />{t("Move down")}</button>
          </div>
          <button type="button" className="button danger" id="designer-field-remove" onClick={() => designer.removeFieldFromForm(id)}><Icon name="minus" />{t("Remove from the form")}</button>
        </>
      ) : <button type="button" className="button primary" id="designer-field-add" onClick={() => designer.addFieldToForm(id)}><Icon name="plus" />{t("Add to the form")}</button>}
    </>
  );
}
