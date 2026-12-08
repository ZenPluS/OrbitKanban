// Tool bar of the form designer: title, undo, redo, default layout, cancel and save.
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { BarButton } from '../../kit/BarButton.jsx';

export function DesignerBar({ session }) {
  const app = useApp(), { t } = useText(), designer = app.formDesigner;
  const organization = app.state.organizations.find(item => item.id === session.organizationId)?.name || '';
  return (
    <header className="designer-bar">
      <div className="designer-title"><span className="eyebrow">{t("Form designer")} · {organization}</span><h2 id="form-designer-title">{t("Task editor layout")}</h2></div>
      <div className="designer-tools">
        <BarButton appearance="subtle" id="designer-undo" title={t("Undo (Ctrl+Z)")} aria-label={t("Undo (Ctrl+Z)")} icon={<Icon name="undo" />} disabled={!session.undoStack.length} onClick={designer.undo} />
        <BarButton appearance="subtle" id="designer-redo" title={t("Redo (Ctrl+Y)")} aria-label={t("Redo (Ctrl+Y)")} icon={<Icon name="redo" />} disabled={!session.redoStack.length} onClick={designer.redo} />
        <BarButton id="designer-reset" icon={<Icon name="reset" />} onClick={designer.resetLayout}>{t("Restore default layout")}</BarButton>
        <span className="designer-divider" aria-hidden="true" />
        <BarButton id="designer-cancel" onClick={designer.requestClose}>{t("Cancel")}</BarButton>
        <BarButton appearance="primary" id="designer-save" icon={<Icon name="check" />} onClick={session.save}>{t("Save")}</BarButton>
      </div>
    </header>
  );
}