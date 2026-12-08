// CSV import of tasks or issues: the button opens the file picker of the hidden input next to it.
import { useRef } from 'react';
import { useApp, useText } from '../view/AppContext.js';
import { BarButton } from './BarButton.jsx';

export function CsvButton({ kind }) {
  const app = useApp(), { t } = useText(), input = useRef(null);
  const choose = app.notifier.action(async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) await app.csvImport.csvImportDialog(file, kind);
  });
  return (
    <>
      <BarButton id={`import-csv-${kind}`} onClick={() => input.current.click()}>{t("Import CSV")}</BarButton>
      <input type="file" id={`csv-file-${kind}`} accept=".csv,.tsv,text/csv,text/tab-separated-values" hidden ref={input} onChange={choose} />
    </>
  );
}
