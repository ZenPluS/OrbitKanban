// A board without the column it is built on explains which one to restore.
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { PageHeading } from '../kit/PageHeading.jsx';

export function MissingColumn({ type, column }) {
  const app = useApp(), { t, fill } = useText();
  return (
    <>
      <PageHeading title={app.sections.title(type)} subtitle="" />
      <section className="panel empty">
        <p>{fill("This view needs the {0} column. Restore it in Column management.", t(app.columns.taskColumnDefs[column].name))}</p>
        <Button appearance="primary" id="restore-view-column" onClick={() => app.settings.openSettingsTab('custom-columns')}>{t("Column management")}</Button>
      </section>
    </>
  );
}
