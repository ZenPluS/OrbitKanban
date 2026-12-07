// Editor of an issue association: portal code, incident and problem with a live duplicate warning, then the custom columns of the issues.
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { ColumnSchema, IssueMatcher, RequiredFields } from '../shared.js';
import { CustomFieldEditor } from '../controls/CustomFieldEditor.jsx';
import { FieldError } from '../controls/FieldError.jsx';
import { boxProps, controlProps } from '../controls/FieldProps.js';
import { FormCodeContext, createCodeStore } from '../controls/FormCode.js';
import { RequiredText } from '../controls/RequiredText.jsx';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const BUILTIN = ['code', 'incident', 'problem'];

// Built-in text field: label text, the input, then whatever follows it (the portal code suggestions).
function BuiltinField({ label, box, className = 'field', children }) {
  const { t } = useText();
  return (
    <label {...boxProps(box, className)}>
      <RequiredText box={box}>{t(label)}</RequiredText>
      {children}
      <FieldError box={box} />
    </label>
  );
}

// Duplicate group of the association with the values typed so far; saving stays possible.
function findDuplicate(app, issue, values) {
  const { tasks, issues: saved } = app.state.data;
  const issues = [...saved.filter(entry => entry.id !== issue.id), { id: issue.id, ...values }], result = IssueMatcher.findDuplicates(tasks, issues), group = result.issues.get(issue.id);
  return group ? { identical: result.identical.includes(issue.id), line: app.taskFilter.issueDuplicateLine(issue.id, group, issues) } : null;
}

export function IssueEditor({ issue, existing }) {
  const app = useApp(), { t } = useText(), { settings } = app.state.data;
  const has = id => app.hasColumn(id, 'issues');
  const [plan] = useState(() => ({ custom: ColumnSchema.fieldsOf(settings, 'issues'), required: new Set(RequiredFields.requiredOf(settings, 'issues')) }));
  const [code] = useState(() => has('code') ? createCodeStore(issue.code) : null);
  const [duplicate, setDuplicate] = useState(() => findDuplicate(app, issue, Object.fromEntries(BUILTIN.map(id => [id, has(id) && issue[id] || '']))));
  const [errors, setErrors] = useState({});
  const box = id => ({ id, required: plan.required.has(id), error: errors[id] });
  const edited = id => { if (errors[id]) flushSync(() => setErrors(({ [id]: _, ...rest }) => rest)); };
  const typed = event => {
    const id = event.target.closest?.('[data-required]')?.dataset.formField;
    if (id) edited(id);
  };
  const retype = event => {
    const input = event.currentTarget, { elements } = input.form;
    flushSync(() => {
      if (input.name === 'code') code?.set(input.value);
      setDuplicate(findDuplicate(app, issue, Object.fromEntries(BUILTIN.map(id => [id, elements[id]?.value || '']))));
    });
  };
  const save = app.notifier.action(event => {
    event.preventDefault();
    const form = event.currentTarget, missing = app.taskForm.missingRequiredFields(form, 'issues');
    flushSync(() => setErrors(Object.fromEntries(missing.map(container => [container.dataset.formField, `required-error-${app.uid()}`]))));
    if (missing.length) app.taskForm.reportMissingFields(missing, 'issues');
    return app.issues.saveIssue(form, issue);
  });
  const codes = [...new Set(app.state.data.tasks.map(task => task.code).filter(Boolean))];
  return (
    <FormCodeContext.Provider value={code}>
      <form id="issue-form" onSubmit={save} onInput={typed} onChange={typed}>
        <div className="modal-heading"><h2>{t(existing ? "Edit association" : "New association")}</h2><button className="icon-button" type="button" data-close="" aria-label={t("Close")}><Icon name="close" /></button></div>
        <div className="form-grid">
          {has('code') && (
            <BuiltinField label="Portal code" box={box('code')} className="field full">
              <input name="code" defaultValue={issue.code ?? ''} list="task-codes" {...controlProps(box('code'))} onInput={retype} />
              <datalist id="task-codes">{codes.map(value => <option key={value} value={value} />)}</datalist>
            </BuiltinField>
          )}
          {has('incident') && <BuiltinField label="Incident" box={box('incident')}><input name="incident" defaultValue={issue.incident ?? ''} placeholder={t("INC-00001")} {...controlProps(box('incident'))} onInput={retype} /></BuiltinField>}
          {has('problem') && <BuiltinField label="Problem" box={box('problem')}><input name="problem" defaultValue={issue.problem ?? ''} placeholder={t("PRB-00001")} {...controlProps(box('problem'))} onInput={retype} /></BuiltinField>}
          <p className="duplicate-warning full" id="issue-duplicate" hidden={!duplicate}>
            {duplicate && <>
              <strong><Icon name="copy" />{t(duplicate.identical ? "An identical association already exists" : "Incident already present")}</strong>
              <span>{duplicate.line}</span>
              <span>{t("You can still save: the association will be flagged as a duplicate.")}</span>
            </>}
          </p>
          {plan.custom.length > 0 && (
            <section className="custom-edit-fields full">
              <h3>{t("Custom columns")}</h3>
              <div className="form-grid">{plan.custom.map(field => <CustomFieldEditor key={field.id} field={field} record={issue} kind="issues" box={box(field.id)} onEdit={edited} />)}</div>
            </section>
          )}
        </div>
        <div className="modal-actions">
          {existing && <button type="button" className="button danger" id="delete-issue" onClick={() => app.issues.deleteIssue(issue)}>{t("Delete")}</button>}
          <span className="spacer" />
          <button type="button" className="button" data-close="">{t("Cancel")}</button>
          <button className="button primary" type="submit">{t("Save association")}</button>
        </div>
      </form>
    </FormCodeContext.Provider>
  );
}
