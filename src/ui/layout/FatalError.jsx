// Shown instead of the views when the workspace cannot be loaded; the archive is never touched from here.
import { Button } from '@fluentui/react-components';
import { useApp } from '../view/AppContext.js';

export function FatalError({ message }) {
  const app = useApp();
  return (
    <section className="fatal-error">
      <h1>{app.t("Cannot open the workspace")}</h1>
      <p>{app.t(message)}</p>
      <p>{app.t("Check folder write permissions and preserve the existing archive before making changes.")}</p>
      <Button appearance="primary" id="retry-load" onClick={() => app.boot()}>{app.t("Retry")}</Button>
    </section>
  );
}
