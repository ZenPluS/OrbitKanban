// Language panel: the organization language and the translation repositories that LanguageSettings draws.
import { useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';

export function LanguagesPanel() {
  const { state, languages } = useApp(), { t } = useText();
  // LanguageSettings rewrites the options in place after a language operation.
  const [options] = useState(() => ({ __html: languages.languageOptions(state.data.settings.language) }));
  return (
    <section className="panel settings-section full" id="languages-panel">
      <h2>{t("Language & translations")}</h2>
      <p className="section-description">{t("Choose the language of this organization. Translations are plain JSON files: you can add more without changing the app.")}</p>
      <div className="form-grid">
        <label className="field">{t("Interface language")}<select id="language" dangerouslySetInnerHTML={options} /><small>{t("Language is saved per organization. Custom names and content are not translated.")}</small></label>
        <p className="language-missing" id="language-missing" role="status" hidden>{t("This language is not installed on this PC: texts are shown in English.")}</p>
      </div>
      <div id="languages-details" />
    </section>
  );
}
