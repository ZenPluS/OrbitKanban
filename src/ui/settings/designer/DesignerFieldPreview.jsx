// Inert copy of a task editor control in the form designer: the Fluent fields, controls and classes of the real form, so sizes in the designer match the task editor.
import { Checkbox, Field, Select, Toolbar, ToolbarButton } from '@fluentui/react-components';
import { ColumnSchema } from '../../shared.js';
import { useApp, useText } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { classes } from '../../kit/classes.js';
import { FieldBox, requiredMark } from '../../kit/FieldBox.jsx';
import { TextInput } from '../../kit/TextInput.jsx';
import { RICH_COMMANDS } from '../../controls/RichEditor.jsx';

// A labels button like the kit choice buttons, showing its empty state.
const ChoicePreview = ({ text, reference }) => (
  <button type="button" className={classes('task-tags-button', reference && 'reference-picker')}><span className="tag-chips"><span className="muted">{text}</span></span><Icon name="chevron-down" /></button>
);

export function DesignerFieldPreview({ field, required }) {
  const app = useApp(), { t, fill } = useText(), settings = app.state.settingsDraft, label = app.taskLayout.layoutFieldName(field);
  // Only the required mark of the form box: the preview is not part of a task form.
  const box = required ? { required: true } : undefined;
  if (field.type === 'richtext') return (
    <FieldBox box={box} className="rich-field full" label={label}>
      <div className="rich-editor">
        <Toolbar size="small" className="rich-toolbar">{RICH_COMMANDS.map(([command, title, face]) => <ToolbarButton key={command} type="button" aria-label={t(title)}>{face(t)}</ToolbarButton>)}</Toolbar>
        <div className="editable" />
      </div>
    </FieldBox>
  );
  if (field.type === 'attachments') return (
    <section className="task-attachment-section designer-attachment-preview">
      <h3 className="task-form-section-title">{label}</h3>
      <div className="attachment-dropzone"><span className="attachment-drop-icon"><Icon name="transfer" /></span><strong>{t("Drop files here or choose files")}</strong><small>{t("TXT, JSON, PDF, DOCX, PPTX, CSV, HTML, JS, SQL and XLSX · up to 100 MB per file")}</small></div>
      <div className="attachment-files"><p className="muted">{t("No attachments yet. Drop files here or choose them from your device.")}</p></div>
    </section>
  );
  if (field.id === 'highlight' && field.builtin) return <FieldBox box={box} label={label}><div className="highlight-picker"><ChoicePreview text={t("No highlight")} /></div></FieldBox>;
  if (field.builtin && field.id === 'effort') return (
    <div className="form-grid task-effort-fields">
      <Field className="field" label={{ children: t("Effort in days"), required: requiredMark(box, t) }} hint={fill("1 day = {0} hours", settings.hoursPerDay)}><TextInput type="number" defaultValue="0" /></Field>
      <Field className="field" label={t("Additional effort in hours")}><TextInput type="number" defaultValue="0" /></Field>
    </div>
  );
  if (field.id === 'hidden') return <div className="field full checkbox-field"><Checkbox label={t("Hide from the task list only (still visible in milestones and kanban)")} /></div>;
  if (field.id === 'matches') {
    const linked = id => ColumnSchema.hasColumn(settings, 'tasks', id) && ColumnSchema.hasColumn(settings, 'issues', id);
    return <div className="auto-match full"><span><Icon name="link" />{t("Automatic link by portal code")}</span><div>{linked('incident') && <>Incident: <strong>—</strong></>}{' '}{linked('problem') && <>Problem: <strong>—</strong></>}</div></div>;
  }
  if (field.type === 'child') return (
    <FieldBox box={box} className="reference-field" label={label} hint={t("Filled in automatically from the tasks that list this one as a predecessor.")}>
      <div className="reference-chips"><span className="muted">{t("No successors yet")}</span></div>
    </FieldBox>
  );
  if (field.type === 'multiselect' || field.type === 'parent') {
    const parent = field.type === 'parent';
    return <FieldBox box={box} className={parent ? 'reference-field' : undefined} label={label}><div><ChoicePreview text={`+ ${parent ? t("Choose predecessors") : label}`} reference={parent} /></div></FieldBox>;
  }
  if (field.type === 'platform') return (
    <FieldBox box={box} className="platform-field" label={label}>
      <TextInput placeholder={field.template ? t("Code on the platform or full link") : 'https://'} />
      <small className="platform-preview">{t(field.template ? "Enter the code on this platform or a full link." : "Enter the full web address.")}</small>
    </FieldBox>
  );
  let control;
  if (field.type === 'select' || field.type === 'boolean') control = <Select><option>{field.builtin ? t("Unassigned") : '—'}</option></Select>;
  else control = <TextInput type={field.type === 'date' ? 'date' : ['number', 'effort'].includes(field.type) ? 'number' : 'text'} placeholder={field.builtin && field.id === 'code' ? t("e.g. PRJ-1042") : undefined} />;
  return <FieldBox box={box} label={label} hint={field.type === 'effort' ? t("Value in hours") : undefined}>{control}</FieldBox>;
}