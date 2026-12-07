// Section of the designed form: tab with its name and columns, title and grid of field items (or the empty-section hint).
import { useApp, useText } from '../../view/AppContext.js';
import { classes } from '../../kit/classes.js';
import { DesignerItem } from './DesignerItem.jsx';

// section, titleId, rows and fields come from taskForm.planTaskLayout, like the sections of the real task form.
export function DesignerSection({ session, section, titleId, rows, fields }) {
  const app = useApp(), { t, fill } = useText(), { selection } = session;
  const label = app.taskLayout.layoutSectionLabel(section, session.sectionPosition(section.id)), Section = titleId ? 'section' : 'div';
  return (
    <Section className={classes('task-form-section', fields.some(field => field.rich) && 'has-rich', 'designer-section', selection.type === 'section' && selection.id === section.id && 'is-selected')}
      data-section={section.id} aria-labelledby={titleId || undefined} data-designer-section={section.id} tabIndex={0} aria-label={`${t("Section")}: ${label}`}>
      <span className="designer-section-tab"><span className="designer-grab" aria-hidden="true" />{label} · {fill(section.columns === 1 ? "1 column" : "{0} columns", section.columns)}</span>
      {titleId && <h3 className="task-form-section-title" id={titleId}>{section.name}</h3>}
      <div className="task-form-grid" style={{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))`, gridTemplateRows: rows }}>
        {section.fields.length ? fields.map(field => <DesignerItem key={field.id} session={session} place={field} />) : <p className="designer-empty-section">{t("Drag fields here")}</p>}
      </div>
    </Section>
  );
}
