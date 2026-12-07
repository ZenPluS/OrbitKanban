// Tool bar of the form designer: title, undo, redo, default layout, cancel and save.
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';

export function DesignerBar({ session }) {
  const app = useApp(), { t } = useText(), designer = app.formDesigner;
  const organization = app.state.organizations.find(item => item.id === session.organizationId)?.name || '';
  return (
    <header className="designer-bar">
      <div className="designer-title"><span className="eyebrow">{t("Form designer")} · {organization}</span><h2 id="form-designer-title">{t("Task editor layout")}</h2></div>
      <div className="designer-tools">
        <button type="button" className="icon-button" id="designer-undo" title={t("Undo (Ctrl+Z)")} aria-label={t("Undo (Ctrl+Z)")} disabled={!session.undoStack.length} onClick={designer.undo}><Icon name="undo" /></button>
        <button type="button" className="icon-button" id="designer-redo" title={t("Redo (Ctrl+Y)")} aria-label={t("Redo (Ctrl+Y)")} disabled={!session.redoStack.length} onClick={designer.redo}><Icon name="redo" /></button>
        <button type="button" className="button" id="designer-reset" onClick={designer.resetLayout}><Icon name="reset" />{t("Restore default layout")}</button>
        <span className="designer-divider" aria-hidden="true" />
        <button type="button" className="button" id="designer-cancel" onClick={designer.requestClose}>{t("Cancel")}</button>
        <button type="button" className="button primary" id="designer-save" onClick={session.save}><Icon name="check" />{t("Save")}</button>
      </div>
    </header>
  );
}
