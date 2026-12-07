// Form preview of the designer over the blurred app: the task window with its sections and fields, the resize edges and the size line.
import { useMemo } from 'react';
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { classes } from '../../kit/classes.js';
import { DesignerBackdrop } from './DesignerBackdrop.jsx';
import { DesignerSection } from './DesignerSection.jsx';

export function DesignerCanvas({ session }) {
  const app = useApp(), { t } = useText(), layout = session.layout;
  // Planned once per paint (canvasKey), like the legacy canvas: the section title ids stay the same between paints.
  const columns = useMemo(() => app.taskForm.planTaskLayout(layout, app.state.settingsDraft, id => session.byId.has(id), { keepEmpty: true }), [session, session.canvasKey]);
  // The blurred app is a picture taken when the designer opened.
  const backdrop = useMemo(() => <DesignerBackdrop session={session} />, [session]);
  // fit() adds the zoom (transform) to the window and the size of the frame and the size line.
  const style = { '--task-form-width': `${layout.width}px`, '--task-form-height': `${layout.height || 720}px` };
  return (
    <div className="designer-canvas">
      <div className="designer-ghost" aria-hidden="true" inert>{backdrop}</div>
      <div className="designer-stage" id="designer-stage">
        <div className="designer-frame" id="designer-frame">
          <div className={classes('task-form designer-modal', layout.height > 0 && 'fixed-height', session.selection.type === 'form' && 'is-selected')} id="designer-modal" style={style}>
            <div className="modal-heading" inert><div><div className="eyebrow">TASK</div><h2>{t("Edit task")}</h2></div><span className="icon-button"><Icon name="close" /></span></div>
            <div className="task-edit-layout" id="designer-layout" role="group" aria-label={t("Form preview")} style={{ gridTemplateColumns: app.taskForm.taskLayoutTemplate(columns) }}>
              {columns.map(column => (
                <div className="task-form-column" data-layout-column={column.index} key={column.index}>
                  {column.sections.length ? column.sections.map(place => <DesignerSection key={place.section.id} session={session} {...place} />)
                    : <p className="designer-empty-column" data-empty-column={column.index}>{t("Drag a field or a section here")}</p>}
                </div>
              ))}
            </div>
            <div className="modal-actions" inert><span className="button danger">{t("Delete")}</span><span className="spacer" /><span className="button">{t("Cancel")}</span><span className="button primary">{t("Save task")}</span></div>
          </div>
          <div className="designer-grip designer-grip-e" data-grip="e" tabIndex={0} role="separator" aria-orientation="vertical" aria-label={t("Window width")} />
          <div className="designer-grip designer-grip-s" data-grip="s" tabIndex={0} role="separator" aria-orientation="horizontal" aria-label={t("Window height")} />
          <div className="designer-grip designer-grip-se" data-grip="se" aria-hidden="true" />
        </div>
        <p className="designer-size" id="designer-size" aria-live="polite" />
      </div>
    </div>
  );
}
