// Columns and sections of a designed task form (taskForm.planTaskLayout), with every field drawn by renderField at its place in the section grid.
import { Fragment } from 'react';
import { classes } from '../kit/classes.js';

// renderField(id, place) receives place = { style, rich } to spread on the field container through its box; extra closes the first column.
export function TaskFormLayout({ columns, renderField, extra }) {
  return columns.map(column => (
    <div key={column.index} className="task-form-column" data-layout-column={column.index}>
      {column.sections.map(({ section, titleId, rows, fields }) => {
        const Section = titleId ? 'section' : 'div';
        return (
          <Section key={section.id} className={classes('task-form-section', fields.some(field => field.rich) && 'has-rich')} data-section={section.id} aria-labelledby={titleId || undefined}>
            {titleId && <h3 className="task-form-section-title" id={titleId}>{section.name}</h3>}
            <div className="task-form-grid" style={{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))`, gridTemplateRows: rows }}>
              {fields.map(field => <Fragment key={field.id}>{renderField(field.id, { style: { gridColumn: `${field.column} / span ${field.span}`, gridRow: String(field.row) }, rich: field.rich })}</Fragment>)}
            </div>
          </Section>
        );
      })}
      {column === columns[0] && extra}
    </div>
  ));
}
