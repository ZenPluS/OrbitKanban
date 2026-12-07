// Import of an exported file: which of its parts to apply, and into this organization or a new one.
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { OrganizationTransfer } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const KIND_NAMES = { themes: "Themes", settings: "Settings", data: "Data", organization: "Full organization" };

function RadioCard({ name, value, title, detail, checked, disabled, onChange }) {
  const { t } = useText();
  return <label className="radio-card"><input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} /><span><strong>{t(title)}</strong><small>{detail}</small></span></label>;
}

function ImportPart({ name, title, detail, checked, onChange, children }) {
  const { t } = useText();
  return <div className="import-part"><label className="import-check"><input type="checkbox" name={name} checked={checked} onChange={onChange} /><span><strong>{t(title)}</strong><small>{detail}</small></span></label>{children}</div>;
}

function settingsDetail(settings) {
  if (settings.tags) return "Language, navigation sections, hours per day, text sizes, statuses, urgencies, highlighters, tags, list columns and platform links. Replaces current settings.";
  if (settings.highlights) return "Language, navigation sections, hours per day, text sizes, statuses, urgencies, highlighters and list columns. Replaces the current settings.";
  if (settings.fontSizes) return "Language, navigation sections, hours per day, text sizes, statuses and urgencies. Replaces the current settings.";
  return "Language, navigation sections, hours per day, statuses and urgencies. Replaces the current settings.";
}

export function OrganizationImportDialog({ file }) {
  const app = useApp(), { state, transfer } = app, { t, fill } = useText();
  const [opened] = useState(() => ({
    current: state.organizations.find(o => o.id === state.activeOrganizationId),
    exportedAt: file.exportedAt ? new Date(file.exportedAt).toLocaleString(app.locale(), { dateStyle: 'medium', timeStyle: 'short' }) : '',
    suggestedName: OrganizationTransfer.uniqueOrganizationName(file.organization.name, state.organizations.map(o => o.name), t("Imported organization"))
  }));
  const [choice, setChoice] = useState({ themes: Boolean(file.themes), activateTheme: true, settings: Boolean(file.settings), logoChoice: false, data: Boolean(file.data), dataMode: 'merge', destination: file.kind === 'organization' ? 'new' : 'current' });
  // The checks below the controls read the dialog right after a click, as with the old form.
  const change = values => flushSync(() => setChoice(previous => ({ ...previous, ...values })));
  const toNew = choice.destination === 'new', logo = choice.settings && (toNew || choice.logoChoice);
  const fileTheme = file.themes?.themes.find(theme => theme.id === file.themes.themeId);
  const origin = [file.organization.name ? fill("From “{0}”", file.organization.name) : t("Unnamed organization"), opened.exportedAt && fill("exported on {0}", opened.exportedAt), file.appVersion && `OrbitKanban v${file.appVersion}`].filter(Boolean).join(' · ');
  const notes = [];
  if (toNew) notes.push("A new organization will be created with the selected parts: the current one is left unchanged.");
  else {
    if (choice.settings) notes.push("The current settings will be replaced: existing tasks are kept and mapped to the file’s statuses and urgencies with the same name, otherwise to the same position.");
    else if (choice.data) notes.push("Statuses and urgencies of the imported tasks are mapped to this organization’s ones with the same name, otherwise to the same position.");
    if (choice.data && choice.dataMode === 'replace') notes.push("All current tasks and issues will be deleted and replaced; groups and cards will also be replaced if present in the file.");
    notes.push("To be able to go back, first export a backup or the full organization.");
  }
  const submit = event => {
    const options = { themes: choice.themes, activateTheme: Boolean(file.themes) && choice.activateTheme, settings: choice.settings, logo: Boolean(file.settings?.logo) && logo, data: choice.data, dataMode: file.data && choice.dataMode === 'replace' ? 'replace' : 'merge' };
    transfer.importOrganization(event, file, options, toNew && event.currentTarget.elements.name.value);
  };
  const check = name => event => change({ [name]: event.target.checked });
  const pick = name => event => change({ [name]: event.target.value });
  return (
    <form id="organization-import-form" onSubmit={submit}>
      <div className="modal-heading"><div><div className="eyebrow">{t("IMPORT")}</div><h2>{t("Import from file")}</h2></div><button type="button" className="icon-button" data-close="" aria-label={t("Close")}><Icon name="close" /></button></div>
      <div className="import-source"><span className="import-kind">{t(KIND_NAMES[file.kind])}</span><span>{origin}</span></div>
      <fieldset className="import-parts">
        <legend>{t("What to import")}</legend>
        {file.themes && (
          <ImportPart name="themes" title="Themes" detail={`${app.plural(file.themes.themes.length, 'theme')}: ${t("those with the same identifier are updated, the others are added.")}`} checked={choice.themes} onChange={check('themes')}>
            <label className="import-sub"><input type="checkbox" name="activateTheme" checked={choice.activateTheme} disabled={!choice.themes} onChange={check('activateTheme')} /><span>{fill("Activate the “{0}” theme", fileTheme.name)}</span><span className="theme-swatches">{app.themes.themeFields.map(([key]) => <i key={key} style={{ background: fileTheme[key] }} />)}</span></label>
          </ImportPart>
        )}
        {file.settings && (
          <ImportPart name="settings" title="Settings" detail={t(settingsDetail(file.settings))} checked={choice.settings} onChange={check('settings')}>
            {file.settings.logo && <label className="import-sub"><input type="checkbox" name="logo" checked={logo} disabled={toNew || !choice.settings} onChange={check('logoChoice')} /><img className="import-logo" src={file.settings.logo} alt="" /><span>{t("Also replace the logo")}</span></label>}
          </ImportPart>
        )}
        {file.data && (
          <ImportPart name="data" title="Data" detail={`${app.plural(file.data.tasks.length, "tasks")} · ${app.plural(file.data.issues.length, 'issue')}`} checked={choice.data} onChange={check('data')}>
            <div className="import-sub import-modes" id="import-data-mode" hidden={toNew}>
              <RadioCard name="dataMode" value="merge" title="Add and update" detail={t("Tasks and cards with the same identifier are updated, issues already present are not duplicated.")} checked={choice.dataMode === 'merge'} disabled={!choice.data} onChange={pick('dataMode')} />
              <RadioCard name="dataMode" value="replace" title="Replace everything" detail={t("Tasks and issues are replaced; groups and cards are replaced if present in the file.")} checked={choice.dataMode === 'replace'} disabled={!choice.data} onChange={pick('dataMode')} />
            </div>
          </ImportPart>
        )}
      </fieldset>
      <fieldset className="import-target">
        <legend>{t("Where to import")}</legend>
        <div className="import-destinations">
          <RadioCard name="destination" value="current" title="Into this organization" detail={opened.current.name} checked={!toNew} onChange={pick('destination')} />
          <RadioCard name="destination" value="new" title="Into a new organization" detail={t("The current organization is left unchanged.")} checked={toNew} onChange={pick('destination')} />
        </div>
        <label className="field" id="import-name-field" hidden={!toNew}>{t("New organization name")}<input name="name" maxLength="100" required defaultValue={opened.suggestedName} disabled={!toNew} /></label>
      </fieldset>
      <ul className="import-notes" id="import-notes" aria-live="polite">{notes.map(note => <li key={note}>{t(note)}</li>)}</ul>
      <div className="modal-actions"><span className="spacer" /><button type="button" className="button" data-close="">{t("Cancel")}</button><button type="submit" className="button primary" id="confirm-import" disabled={!(choice.themes || choice.settings || choice.data)}>{t(toNew ? "Create and import" : "Import")}</button></div>
    </form>
  );
}
