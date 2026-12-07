// Excel export dialog: the tasks, columns and sheets written to the workbook. The choices stay in the form until export.
import { useRef, useState } from 'react';
import { Button, Checkbox, Radio } from '@fluentui/react-components';
import { classes } from '../kit/classes.js';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

// The card is the label of its Fluent radio or checkbox, so a click anywhere on it picks the choice.
function ChoiceCard({ type, name, value, checked, disabled, title, detail }) {
  const Choice = type === 'radio' ? Radio : Checkbox;
  return (
    <label className={classes('choice-card', disabled && 'is-disabled')}>
      <Choice name={name} value={value} defaultChecked={checked} disabled={disabled} />
      <span><strong>{title}</strong><small>{detail}</small></span>
    </label>
  );
}

export function ExcelDialog({ choices }) {
  const app = useApp(), { t, fill } = useText(), form = useRef(null), running = useRef(false), [busy, setBusy] = useState(false);
  const { state, excel, columns } = app, selected = state.data.tasks.filter(task => state.selectedTasks.has(task.id)).length;
  const radio = (name, value, title, detail, disabled = false) => <ChoiceCard type="radio" name={name} value={value} checked={choices[name] === value} disabled={disabled} title={t(title)} detail={detail} />;
  const submit = app.notifier.action(async event => {
    event.preventDefault();
    if (running.current) return;
    const options = excel.chooseExcel(new FormData(form.current));
    running.current = true;
    setBusy(true);
    try {
      // The dialog may have been closed or replaced while the file was written.
      if (await excel.exportExcel(options) && form.current && app.$('#modal').open) app.$('#modal').close();
    } finally {
      running.current = false;
      setBusy(false);
    }
  });
  return (
    <form id="excel-form" noValidate ref={form} onSubmit={submit}>
      <DialogHeading eyebrow={t("EXCEL")} title={t("Export to Excel")} />
      <p className="section-description">{t("Create an .xlsx workbook. Summary, milestones and kanban follow the selected tasks. “As shown” also applies issue filters; the other options export all issues.")}</p>
      <fieldset className="excel-group"><legend>{t("Tasks to export")}</legend><div className="choice-grid">
        {radio('scope', 'view', "As shown in the list", fill("{0} · current filters and sorting", app.plural(app.taskFilter.filteredTasks().length, "tasks")))}
        {radio('scope', 'all', "All tasks", fill("{0}, hidden ones included", app.plural(state.data.tasks.length, "tasks")))}
        {radio('scope', 'selected', "Selected only", selected ? fill("{0} selected", selected) : t("No task selected"), !selected)}
      </div></fieldset>
      <fieldset className="excel-group"><legend>{t("Task and issue sheet columns")}</legend><div className="choice-grid">
        {radio('columns', 'visible', "Columns visible in the list", fill("Tasks: {0} · Issues: {1}", columns.shownColumns().length, columns.shownIssueColumns().length))}
        {radio('columns', 'all', "All columns", fill("Tasks: {0} · Issues: {1}", excel.configuredColumns().length, excel.configuredColumns('issues').length))}
      </div></fieldset>
      <fieldset className="excel-group"><legend>{t("Sheets")}</legend><div className="choice-grid sheets">
        {excel.EXCEL_SHEETS.map(([id, name, detail]) => {
          const enabled = excel.sheetEnabled(id);
          return <ChoiceCard key={id} type="checkbox" name="sheets" value={id} checked={choices.sheets.includes(id) && enabled} disabled={!enabled}
            title={typeof name === 'number' ? app.sections.nameOf(id) : t(name)} detail={t(enabled ? detail : "Restore the required column to export this view.")} />;
        })}
      </div></fieldset>
      <div className="modal-actions"><span className="spacer" /><Button type="button" data-close="">{t("Cancel")}</Button><Button type="submit" appearance="primary" id="excel-save" disabled={busy} icon={<Icon name="excel" />}>{t("Export")}</Button></div>
    </form>
  );
}
