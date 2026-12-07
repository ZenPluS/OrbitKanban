// CSV import of tasks or issues: profiles, file options, column mapping, validation and a preview of the rows.
import { useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CsvImporter, CsvImportProfiles, CsvParser } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const profilesOf = (app, kind) => (app.state.data.settings.csvImportProfiles || []).filter(profile => profile.kind === kind);
function selectedProfile(app, kind, session) {
  const profile = profilesOf(app, kind).find(profile => profile.id === session.profileId);
  CsvParser.assert(profile, app.t("The selected CSV import profile no longer exists."));
  return profile;
}
// Validates the mapped rows; the button keeps the last counted label while the preview has an error.
function showPreview(app, kind, session) {
  const { state, t } = app;
  session.preview = undefined; session.table = null;
  try {
    const preview = CsvImporter.prepareImport(state.data, kind, session.rows, session.mapping);
    session.preview = preview;
    session.status = { className: preview.errorCount ? 'csv-errors' : '', summary: app.transfer.fillText("{0} valid rows · {1} errors", preview.records.length, preview.errorCount), errors: preview.errorCount ? preview.errors.map(error => t("Data row") + ' ' + error.row + (error.column ? ` · ${error.custom ? error.column : t(error.column)}` : '') + ': ' + t(error.message)) : null };
    const fields = session.mapping.filter(Boolean).map(id => session.fields.find(field => field.id === id));
    const text = (record, field) => {
      const value = field.custom ? record.customFields?.[field.id] : field.id === 'effortDays' ? record.effortHours / state.data.settings.hoursPerDay : record[field.id];
      if (field.type === 'select') return field.options.find(option => option.value === value)?.name || '';
      if (field.type === 'multiselect') return (value || []).map(value => field.options.find(option => option.value === value)?.name || value).join(', ');
      if (field.type === 'effort') return String(value ?? '');
      return app.cells.customText(value, field);
    };
    session.table = { headers: fields.map(field => field.custom ? field.name : t(field.name)), rows: preview.records.slice(0, 10).map(record => fields.map(field => text(record, field))) };
    session.label = app.transfer.fillText("Import {0} rows", preview.records.length);
  } catch (error) { session.preview = undefined; session.status = { className: 'csv-errors', text: t(error.message) }; }
}
// Decodes and splits the file with the current options, then maps its columns from the chosen profile or the headers.
function parse(app, kind, session, buffer) {
  const { t } = app;
  Object.assign(session, { rows: [], headers: [], mapping: [], preview: undefined, table: null, mapped: false, needsReview: false, reviewed: false });
  session.fields = CsvImporter.destinations(app.state.data, kind);
  try {
    let text;
    try { text = new TextDecoder(session.options.encoding, { fatal: true }).decode(buffer); }
    catch { throw new Error(t("The file does not match the selected encoding. Try Windows-1252 or UTF-16 LE.")); }
    const { separator, header } = session.options;
    const parsed = CsvParser.parseCsv(text, separator === 'tab' ? '\t' : separator);
    session.headers = header ? parsed.rows[0] : parsed.rows[0].map((_, i) => `${t("Column")} ${i + 1}`);
    session.rows = header ? parsed.rows.slice(1) : parsed.rows;
    if (session.profileId) ({ mapping: session.mapping, needsReview: session.needsReview } = CsvImportProfiles.apply(selectedProfile(app, kind, session), session.headers, session.fields, header));
    else session.mapping = header ? CsvImporter.suggestMapping(session.headers, session.fields) : session.headers.map(() => '');
    session.mapped = true;
    showPreview(app, kind, session);
  } catch (error) { session.mapped = false; session.table = null; session.status = { className: 'csv-errors', text: t(error.message) }; }
}

export function CsvImportForm({ fileName, buffer, kind }) {
  const app = useApp(), { t } = useText(), [, redraw] = useReducer(version => version + 1, 0);
  const form = useRef(null), name = useRef(null), separator = useRef(null), encoding = useRef(null), header = useRef(null);
  const [session] = useState(() => {
    const opened = { profileId: '', busy: false, deleteArmed: false, label: t("Import rows"), options: { name: '', separator: '', encoding: 'utf-8', header: true }, generation: 0 };
    parse(app, kind, opened, buffer);
    return opened;
  });
  const { busy, preview } = session, profiles = profilesOf(app, kind);
  const draw = () => flushSync(redraw);
  const readOptions = () => { session.options = { name: name.current.value, separator: separator.current.value, encoding: encoding.current.value, header: header.current.checked }; };
  const reparse = () => { readOptions(); parse(app, kind, session, buffer); draw(); };
  const busyGuard = () => { if (session.busy) throw new Error(t("A save is in progress. Please try again in a moment.")); };
  // While the organization is saved the dialog stays locked; once it is done it is drawn again if still open.
  const whileBusy = async run => {
    session.busy = true; showPreview(app, kind, session); draw();
    try { await run(); } finally { session.busy = false; if (form.current?.isConnected) { showPreview(app, kind, session); draw(); } }
  };
  const chooseProfile = event => app.notifier.action(() => {
    readOptions();
    session.profileId = event.target.value; session.deleteArmed = false;
    if (session.profileId) {
      const profile = selectedProfile(app, kind, session);
      session.options = { name: profile.name, separator: profile.separator, encoding: profile.encoding, header: profile.firstRowHeader };
    } else session.options.name = '';
    session.generation++;
    parse(app, kind, session, buffer); draw();
  })();
  const saveProfile = update => app.notifier.action(async () => {
    busyGuard();
    const profileName = name.current.value.trim(), id = update ? selectedProfile(app, kind, session).id : app.uid();
    CsvParser.assert(profileName && profileName.length <= 60, t("Enter a profile name (up to 60 characters)."));
    const candidate = CsvImportProfiles.create({ id, name: profileName, kind, separator: separator.current.value, encoding: encoding.current.value, firstRowHeader: header.current.checked }, session.headers, session.mapping, session.fields);
    await whileBusy(async () => {
      await app.history.commit(next => {
        const list = next.settings.csvImportProfiles ||= [], index = list.findIndex(profile => profile.id === id);
        CsvParser.assert(!update || index >= 0, t("The selected CSV import profile no longer exists."));
        CsvParser.assert(!list.some(profile => profile.id !== id && profile.kind === kind && profile.name.trim().toLocaleLowerCase() === profileName.toLocaleLowerCase()), t("A CSV import profile with this name already exists."));
        const available = CsvImporter.destinations(next, kind);
        CsvParser.assert(candidate.columns.every(column => !column.target || available.some(field => field.id === column.target && field.type === column.type)), t("The CSV destination fields changed. Review the mapping."));
        CsvParser.assert(index >= 0 || list.length < CsvImportProfiles.LIMIT, t("You can save up to 30 CSV import profiles per organization."));
        if (index >= 0) list[index] = candidate; else list.push(candidate);
      });
      session.profileId = id; session.deleteArmed = false;
      app.notifier.notify("CSV import profile saved.");
    });
  })();
  const deleteProfile = () => app.notifier.action(async () => {
    busyGuard();
    if (!session.deleteArmed) { session.deleteArmed = true; draw(); return; }
    const id = selectedProfile(app, kind, session).id;
    await whileBusy(async () => {
      await app.history.commit(next => {
        CsvParser.assert(next.settings.csvImportProfiles?.some(profile => profile.id === id), t("The selected CSV import profile no longer exists."));
        next.settings.csvImportProfiles = next.settings.csvImportProfiles.filter(profile => profile.id !== id);
      });
      session.profileId = ''; session.deleteArmed = false;
      app.notifier.notify("CSV import profile deleted.");
    });
  })();
  const submit = event => app.notifier.action(async () => {
    event.preventDefault();
    busyGuard();
    if (session.needsReview && !session.reviewed) throw new Error(t("Review the changed CSV mapping before importing."));
    const { preview } = session;
    if (!preview || preview.errorCount || !preview.records.length) throw new Error(t("Fix the errors before importing."));
    const { rows, mapping, fields } = session;
    session.busy = true; draw();
    let count;
    try {
      await app.history.commit(next => {
        const available = CsvImporter.destinations(next, kind);
        if (mapping.some(id => id && !available.some(field => field.id === id && field.type === fields.find(original => original.id === id)?.type))) throw new Error(t("The CSV destination fields changed. Review the mapping."));
        const result = CsvImporter.prepareImport(next, kind, rows, mapping);
        if (result.errorCount) throw new Error(t("The data or catalogs have changed. Reopen the import and check the mapping."));
        count = result.records.length; next[kind].push(...result.records);
      });
      if (form.current?.isConnected) app.$('#modal').close();
      app.shell.rerenderPreservingView(); app.notifier.notify(app.transfer.fillText("Imported {0} rows.", count));
    } finally { session.busy = false; if (form.current?.isConnected) { showPreview(app, kind, session); draw(); } }
  })();
  const nameKey = event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    form.current.querySelector(session.profileId ? '#csv-profile-update' : '#csv-profile-save').click();
  };
  const { options, generation, status, table } = session;
  const ready = preview && !busy && !preview.errorCount && preview.records.length && !(session.needsReview && !session.reviewed);
  return (
    <form id="csv-import-form" ref={form} onSubmit={submit}>
      <div className="modal-heading"><div><div className="eyebrow">{`CSV · ${app.sections.nameOf(kind)}`}</div><h2>{t("Import CSV")}</h2></div><button type="button" className="icon-button" data-close="" aria-label={t("Close")}><Icon name="close" /></button></div>
      <p>{fileName}</p>
      <p className="section-description">{t("Rows will be added without overwriting existing ones. Duplicates will be flagged as usual.")}</p>
      <div className="csv-options csv-profiles">
        <label className="field">{t("Import profile")}<select id="csv-profile" value={session.profileId} disabled={busy} onChange={chooseProfile}><option value="">{t("Manual mapping")}</option>{profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select></label>
        <label className="field">{t("Profile name")}<input key={generation} ref={name} id="csv-profile-name" maxLength="60" autoComplete="off" defaultValue={options.name} disabled={busy} onKeyDown={nameKey} /></label>
        <div className="csv-profile-actions">
          <button type="button" className="button small" id="csv-profile-save" disabled={busy} onClick={() => saveProfile(false)}>{t("Save new profile")}</button>
          <button type="button" className="button small" id="csv-profile-update" disabled={busy || !session.profileId} onClick={() => saveProfile(true)}>{t("Update profile")}</button>
          <button type="button" className="button small" id="csv-profile-delete" disabled={busy || !session.profileId} onClick={deleteProfile}>{t(session.deleteArmed ? "Confirm deletion" : "Delete profile")}</button>
        </div>
      </div>
      <p className="muted">{t("Profiles belong to this organization and travel with its portable data. Without headers, columns are matched by position.")}</p>
      <div className="csv-options">
        <label className="field">{t("Delimiter")}<select key={generation} ref={separator} id="csv-separator" defaultValue={options.separator} disabled={busy} onChange={reparse}><option value="">{t("Automatic")}</option><option value=";">;</option><option value=",">,</option><option value="tab">Tab</option></select></label>
        <label className="field">{t("Encoding")}<select key={generation} ref={encoding} id="csv-encoding" defaultValue={options.encoding} disabled={busy} onChange={reparse}><option value="utf-8">UTF-8</option><option value="windows-1252">Windows-1252 (Excel)</option><option value="utf-16le">UTF-16 LE</option></select></label>
        <label className="checkbox-field"><input key={generation} ref={header} id="csv-header" type="checkbox" defaultChecked={options.header} disabled={busy} onChange={reparse} /> {t("First row contains headers")}</label>
      </div>
      <p className="muted">{t("Dates: YYYY-MM-DD or DD/MM/YYYY. Numbers: decimal point or comma. Multiple choices and tags: separate with |. Configure catalogs and custom columns first.")}</p>
      {kind === 'tasks' && <p className="muted">{t("Incidents and problems are calculated: import them into the linked issues list.")}</p>}
      <div className="csv-mapping" id="csv-mapping">{session.mapped && <>
        <h3>{t("Map columns")}</h3>
        {session.headers.map((heading, index) => (
          <label key={index} className="csv-map-row">
            <span><strong>{heading || `${t("Column")} ${index + 1}`}</strong><small>{session.rows[0]?.[index]?.slice(0, 100) || '—'}</small></span>
            <select data-csv-column={index} aria-label={t("Destination") + ': ' + heading} value={session.mapping[index] || ''} disabled={busy} onChange={event => { session.mapping[index] = event.target.value; showPreview(app, kind, session); draw(); }}>
              <option value="">{t("Do not import")}</option>
              {session.fields.map(field => <option key={field.id} value={field.id}>{(field.custom ? `${field.name} · ${t("Custom")}` : t(field.name)) + ' · ' + t(app.columns.fieldTypeNames[field.type])}</option>)}
            </select>
          </label>
        ))}
      </>}</div>
      <div id="csv-status" role="status" aria-live="polite" className={status.className}>{status.text ?? <><p>{status.summary}</p>{status.errors && <ul>{status.errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}</>}</div>
      <div className="table-scroll csv-preview" id="csv-preview">{table && (
        <table><caption>{t("Preview of the first 10 valid rows")}</caption><thead><tr>{table.headers.map((heading, index) => <th key={index}>{heading}</th>)}</tr></thead><tbody>{table.rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>)}</tbody></table>
      )}</div>
      <div className="csv-profile-review" id="csv-profile-review-wrap" hidden={!session.needsReview}>
        <p role="alert">{t("The file headers or destination fields changed, or headers are ambiguous. Review every column before importing.")}</p>
        <label className="checkbox-field"><input id="csv-profile-review" type="checkbox" checked={session.reviewed} disabled={busy} onChange={event => { session.reviewed = event.target.checked; showPreview(app, kind, session); draw(); }} /> {t("I reviewed the changed mapping")}</label>
      </div>
      <div className="modal-actions"><span className="spacer" /><button className="button" type="button" data-close="">{t("Cancel")}</button><button className="button primary" type="submit" id="csv-import" disabled={!ready}>{session.label}</button></div>
    </form>
  );
}
