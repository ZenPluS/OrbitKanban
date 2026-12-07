// Inert copy of a task editor control in the form designer: same classes as the real form, so sizes in the designer match the task editor.
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';

export function DesignerFieldPreview({ field, required }) {
  const app = useApp(), { t, fill } = useText(), settings = app.state.settingsDraft, label = app.taskLayout.layoutFieldName(field);
  const mark = required && <span className="required-mark" aria-hidden="true">*</span>;
  const name = <span>{label}{mark}</span>;
  if (field.type === 'richtext') return (
    <div className="field"><span className="field-label">{name}</span><div className="rich-editor"><div className="rich-toolbar"><button type="button"><b>B</b></button><button type="button"><i>I</i></button><button type="button"><u>U</u></button><button type="button">• List</button><button type="button">1. List</button><button type="button">Tx</button></div><div className="editable" /></div></div>
  );
  if (field.type === 'attachments') return (
    <section className="task-attachment-section designer-attachment-preview">
      <h3 className="task-form-section-title">{label}</h3>
      <div className="attachment-dropzone"><span className="attachment-drop-icon"><Icon name="transfer" /></span><strong>{t("Drop files here or choose files")}</strong><small>{t("TXT, JSON, PDF, DOCX, PPTX, CSV, HTML, JS, SQL and XLSX · up to 100 MB per file")}</small></div>
      <div className="attachment-files"><p className="muted">{t("No attachments yet. Drop files here or choose them from your device.")}</p></div>
    </section>
  );
  if (field.id === 'highlight' && field.builtin) return (
    <div className="field">{name}<button type="button" className="task-tags-button" tabIndex={-1}><span className="tag-chips"><span className="muted">{t("No highlight")}</span></span><Icon name="chevron-down" /></button></div>
  );
  if (field.builtin && field.id === 'effort') return (
    <div className="form-grid task-effort-fields">
      <div className="field"><span className="task-effort-label"><span>{t("Effort in days")}{mark}</span> <small>{fill("1 day = {0} hours", settings.hoursPerDay)}</small></span><input type="number" defaultValue="0" tabIndex={-1} /></div>
      <div className="field">{t("Additional effort in hours")}<input type="number" defaultValue="0" tabIndex={-1} /></div>
    </div>
  );
  if (field.id === 'hidden') return <div className="field checkbox-field"><input type="checkbox" tabIndex={-1} />{` ${t("Hide from the task list only (still visible in milestones and kanban)")}`}</div>;
  if (field.id === 'matches') return <div className="auto-match"><span><Icon name="link" />{t("Automatic link by portal code")}</span><div>Incident: <strong>—</strong> Problem: <strong>—</strong></div></div>;
  if (field.type === 'child') return <div className="field reference-field"><span className="field-label">{name}</span><div className="reference-chips"><span className="muted">{t("No successors yet")}</span></div></div>;
  let control;
  if (field.type === 'multiselect' || field.type === 'parent') control = <button type="button" className="task-tags-button" tabIndex={-1}><span className="tag-chips"><span className="muted">+ {field.type === 'parent' ? t("Choose predecessors") : label}</span></span><Icon name="chevron-down" /></button>;
  else if (['select', 'boolean'].includes(field.type)) control = <select tabIndex={-1}><option>{field.builtin ? t("Unassigned") : '—'}</option></select>;
  else control = <input tabIndex={-1} type={field.type === 'date' ? 'date' : ['number', 'effort'].includes(field.type) ? 'number' : 'text'} />;
  return (
    <div className="field">
      {name}{control}
      {field.type === 'effort' ? <small>{t("Value in hours")}</small> : field.type === 'platform' && <small>{t(field.template ? "Enter the code on this platform or a full link." : "Enter the full web address.")}</small>}
    </div>
  );
}
