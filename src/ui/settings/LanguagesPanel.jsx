// Language panel: the organization language and the translation repositories that LanguageSettings loads and updates.
import { Select } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Translator } from '../shared.js';
import { BarButton } from '../kit/BarButton.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { Icon } from '../view/Icon.jsx';
import { LanguageOptions } from './LanguageOptions.jsx';

export function LanguagesPanel() {
  const app = useApp(), { state, languages } = app, { t } = useText(), selection = languages.selection(), busy = languages.busy, info = state.languageInfo;
  useRegion('settings-languages');
  const addOnEnter = event => { if (event.key === 'Enter') { event.preventDefault(); document.getElementById('add-language-repository').click(); } };
  return (
    <section className="panel settings-section full" id="languages-panel">
      <h2>{t("Language & translations")}</h2>
      <p className="section-description">{t("Choose the language of this organization. Translations are plain JSON files: you can add more without changing the app.")}</p>
      <div className="form-grid">
        <FieldBox label={t("Interface language")} controlId="language" hint={t("Language is saved per organization. Custom names and content are not translated.")}>
          {/* After a repository operation the selector is drawn again with the new languages and the choice made so far. */}
          <Select id="language" key={selection.version} defaultValue={selection.options.selected} onChange={languages.chooseLanguage}><LanguageOptions options={selection.options} /></Select>
        </FieldBox>
        <p className="language-missing" id="language-missing" role="status" hidden={Translator.has(selection.chosen)}>{t("This language is not installed on this PC: texts are shown in English.")}</p>
      </div>
      <div id="languages-details">
        <div className="languages-layout">
          <div><h3>{t("Available languages")}</h3><ul className="language-list">{info.languages.map(language => <li key={language.code}><span className="language-name">{language.name}</span><code>{language.code}</code><span className="language-source">{language.source === 'built-in' ? t("Built-in") : language.source}</span></li>)}</ul></div>
          <div>
            <h3>{t("Add a language")}</h3>
            <p>{t("Languages come from public GitHub repositories. Copy the English template from the official repository and add your translation to orbit-languages.json.")}</p>
            <p>{t("Missing texts stay in English. Cached languages work offline.")}</p>
            <BarButton id="language-template" icon={<Icon name="external" />} onClick={languages.openTemplate}>{t("Open official language repository")}</BarButton>
          </div>
        </div>
        <h3>{t("Language repositories")}</h3>
        <p className="muted">{t("References apply to every organization in this portable copy. Refresh is manual; removing a reference keeps cached languages needed by saved organizations.")}</p>
        <div className="appearance-sources">
          {info.repositories.map(source => (
            <article className="appearance-source" key={source.repository}>
              <div>
                <strong>{source.repository}</strong>
                <small>{`${t(source.official ? "Official repository" : "Community repository")} · ${source.updatedAt ? new Date(source.updatedAt).toLocaleString(app.locale()) : t(source.manifest ? "Bundled offline copy" : "Not cached")}`}</small>
                {source.error && <p className="language-errors" role="alert">{t(source.error)}</p>}
              </div>
              <BarButton data-language-refresh={source.repository} disabled={busy} onClick={() => languages.refreshRepository(source.repository)}>{t("Refresh")}</BarButton>
              {!source.official && <BarButton appearance="subtle" data-language-remove={source.repository} disabled={busy} onClick={() => languages.removeRepository(source.repository)}>{t("Remove reference")}</BarButton>}
            </article>
          ))}
        </div>
        <div className="appearance-add">
          <FieldBox label={t("Public GitHub repository")} controlId="language-repository"><TextInput id="language-repository" maxLength={200} placeholder="owner/repository" autoComplete="off" spellCheck="false" disabled={busy} onKeyDown={addOnEnter} /></FieldBox>
          <BarButton id="add-language-repository" disabled={busy} icon={<Icon name="plus" />} onClick={languages.addRepository}>{t("Add repository")}</BarButton>
          <BarButton id="reload-languages" disabled={busy} icon={<Icon name="reset" />} onClick={languages.reload}>{t("Reload cached languages")}</BarButton>
        </div>
        {busy && <p className="muted" role="status">{t("Language repositories are loading.")}</p>}
        {info.errors.filter(error => !error.repository).map((error, index) => <p className="language-errors" role="alert" key={index}>{t(error.message)}</p>)}
      </div>
    </section>
  );
}
