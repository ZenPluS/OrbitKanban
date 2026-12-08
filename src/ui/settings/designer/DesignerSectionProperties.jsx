// Properties of the selected section in the form designer: name, columns, layout column, moves and deletion.
import { Checkbox, Select } from '@fluentui/react-components';
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { TaskLayout } from '../../shared.js';
import { BarButton } from '../../kit/BarButton.jsx';
import { DangerButton } from '../../kit/DangerButton.jsx';
import { FieldBox } from '../../kit/FieldBox.jsx';
import { TextInput } from '../../kit/TextInput.jsx';

export function DesignerSectionProperties({ session, id }) {
  const app = useApp(), { t, fill } = useText(), designer = app.formDesigner, where = session.findSection(id), section = where.section, columns = session.layout.columns;
  return (
    <>
      <div className="designer-props-head"><span className="eyebrow">{t("Section properties")}</span><h3>{app.taskLayout.layoutSectionLabel(section, session.sectionPosition(id))}</h3><span className="muted">{fill(section.fields.length === 1 ? "1 field" : "{0} fields", section.fields.length)}</span></div>
      <FieldBox label={t("Section name")} controlId="designer-section-name">
        <TextInput id="designer-section-name" maxLength={TaskLayout.TASK_LAYOUT.sectionName} defaultValue={section.name} onChange={event => designer.renameSection(id, event.target.value)} />
      </FieldBox>
      <Checkbox className="designer-check" id="designer-section-show" defaultChecked={section.showName} label={t("Show the name on the form")} onChange={event => designer.showSectionName(id, event.currentTarget.checked)} />
      <FieldBox label={t("Columns")} controlId="designer-section-columns">
        <Select id="designer-section-columns" defaultValue={String(section.columns)} onChange={event => designer.setSectionColumns(id, Number(event.target.value))}>{[1, 2, 3, 4].map(count => <option value={count} key={count}>{count}</option>)}</Select>
      </FieldBox>
      {columns.length > 1 && (
        <FieldBox label={t("Layout column")} controlId="designer-section-column">
          <Select id="designer-section-column" defaultValue={String(where.columnIndex)} onChange={event => designer.setSectionColumn(id, Number(event.target.value))}>
            {columns.map((_, columnIndex) => <option value={columnIndex} key={columnIndex}>{fill("Column {0}", columnIndex + 1)}</option>)}
          </Select>
        </FieldBox>
      )}
      <div className="designer-prop-actions">
        <BarButton id="designer-section-up" icon={<Icon name="arrow-up" />} disabled={!where.index} onClick={() => designer.moveSectionBy(id, -1)}>{t("Move up")}</BarButton>
        <BarButton id="designer-section-down" icon={<Icon name="arrow-down" />} disabled={where.index >= where.column.sections.length - 1} onClick={() => designer.moveSectionBy(id, 1)}>{t("Move down")}</BarButton>
      </div>
      <DangerButton id="designer-section-delete" icon={<Icon name="minus" />} onClick={() => designer.deleteSection(id)}>{t("Delete section")}</DangerButton>
      <p className="muted designer-note">{t("The fields of a deleted section go back to the field list.")}</p>
    </>
  );
}