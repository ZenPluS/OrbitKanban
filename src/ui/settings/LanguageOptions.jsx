// Options of an interface language selector: the installed languages, and first the selected one if it is not installed.
import { useText } from '../view/AppContext.js';

export function LanguageOptions({ options }) {
  const { fill } = useText();
  return (
    <>
      {options.missing && <option value={options.selected}>{fill("{0} (not installed)", options.selected)}</option>}
      {options.languages.map(language => <option key={language.code} value={language.code}>{language.name}</option>)}
    </>
  );
}
