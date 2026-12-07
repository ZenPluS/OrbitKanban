// Properties of the selected section in the form designer: name, columns, layout column, moves and deletion.
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { TaskLayout } from '../../shared.js';

export function DesignerSectionProperties({ session, id }) {
  const app = useApp(), { t, fill } = useText(), designer = app.formDesigner, where = session.findSection(id), section = where.section, columns = session.layout.columns;
  return (
    <>
      <div className="designer-props-head"><span className="eyebrow">{t("Section properties")}</span><h3>{app.taskLayout.layoutSectionLabel(section, session.sectionPosition(id))}</h3><span className="muted">{fill(section.fields.length === 1 ? "1 field" : "{0} fields", section.fields.length)}</span></div>
      <label className="field">{t("Section name")}<input id="designer-section-name" maxLength={TaskLayout.TASK_LAYOUT.sectionName} defaultValue={section.name} onChange={event => designer.renameSection(id, event.target.value)} /></label>
      <label className="checkbox-field designer-check"><input type="checkbox" id="designer-section-show" defaultChecked={section.showName} onChange={event => designer.showSectionName(id, event.target.checked)} />{` ${t("Show the name on the form")}`}</label>
      <label className="field">{t("Columns")}<select id="designer-section-columns" defaultValue={String(section.columns)} onChange={event => designer.setSectionColumns(id, Number(event.target.value))}>{[1, 2, 3, 4].map(count => <option value={count} key={count}>{count}</option>)}</select></label>
      {columns.length > 1 && (
        <label className="field">{t("Layout column")}<select id="designer-section-column" defaultValue={String(where.columnIndex)} onChange={event => designer.setSectionColumn(id, Number(event.target.value))}>
          {columns.map((_, columnIndex) => <option value={columnIndex} key={columnIndex}>{fill("Column {0}", columnIndex + 1)}</option>)}
        </select></label>
      )}
      <div className="designer-prop-actions">
        <button type="button" className="button small" id="designer-section-up" disabled={!where.index} onClick={() => designer.moveSectionBy(id, -1)}><Icon name="arrow-up" />{t("Move up")}</button>
        <button type="button" className="button small" id="designer-section-down" disabled={where.index >= where.column.sections.length - 1} onClick={() => designer.moveSectionBy(id, 1)}><Icon name="arrow-down" />{t("Move down")}</button>
      </div>
      <button type="button" className="button danger" id="designer-section-delete" onClick={() => designer.deleteSection(id)}><Icon name="minus" />{t("Delete section")}</button>
      <p className="muted designer-note">{t("The fields of a deleted section go back to the field list.")}</p>
    </>
  );
}
