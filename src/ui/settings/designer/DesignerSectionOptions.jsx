// Options of the sections of the designed form, as "Column 2 › Section name" when the form has more layout columns.
export function DesignerSectionOptions({ app, session }) {
  const several = session.layout.columns.length > 1;
  return session.allSections().map((entry, index) => (
    <option value={entry.section.id} key={entry.section.id}>{(several ? `${app.transfer.fillText("Column {0}", entry.columnIndex + 1)} › ` : '') + app.taskLayout.layoutSectionLabel(entry.section, index)}</option>
  ));
}
