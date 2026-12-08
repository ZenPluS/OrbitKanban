// Form preview of the designer over the blurred app: the task window with its heading, sections, fields and actions as the task editor draws them, the resize edges and the size line.
import { useMemo } from 'react';
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { classes } from '../../kit/classes.js';
import { DangerButton } from '../../kit/DangerButton.jsx';
import { DialogHeading } from '../../kit/DialogHeading.jsx';
import { DesignerBackdrop } from './DesignerBackdrop.jsx';
import { DesignerSection } from './DesignerSection.jsx';

// The groups picker of the task editor heading, as a new task shows it.
function GroupsPreview() {
  const { t } = useText();
  return (
    <div className="task-groups-picker">
      <span className="field-label"><Icon name="groups" />{t("Groups")}</span>
      <div className="task-groups-control"><button type="button" className="task-tags-button"><span className="tag-chips"><span className="muted">+ {t("Add to a group")}</span></span><Icon name="chevron-down" /></button></div>
    </div>
  );
}

export function DesignerCanvas({ session }) {
  const app = useApp(), { t } = useText(), layout = session.layout, groups = Boolean(app.state.data.groups?.length);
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
            <DialogHeading eyebrow={t("TASK")} title={t("Edit task")} inert>{groups && <GroupsPreview />}</DialogHeading>
            <div className="task-edit-layout" id="designer-layout" role="group" aria-label={t("Form preview")} style={{ gridTemplateColumns: app.taskForm.taskLayoutTemplate(columns) }}>
              {columns.map(column => (
                <div className="task-form-column" data-layout-column={column.index} key={column.index}>
                  {column.sections.length ? column.sections.map(place => <DesignerSection key={place.section.id} session={session} {...place} />)
                    : <p className="designer-empty-column" data-empty-column={column.index}>{t("Drag a field or a section here")}</p>}
                </div>
              ))}
            </div>
            <div className="modal-actions" inert><DangerButton>{t("Delete")}</DangerButton><span className="spacer" /><Button>{t("Cancel")}</Button><Button appearance="primary">{t("Save task")}</Button></div>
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
