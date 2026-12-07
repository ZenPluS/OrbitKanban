// Title of a view with its description and the actions on the right.
import { useText } from '../view/AppContext.js';

export function PageHeading({ title, subtitle, children }) {
  const { t } = useText();
  return (
    <section className="page-heading">
      <div><h1>{title}<span className="title-dot">.</span></h1><p>{t(subtitle)}</p></div>
      <div className="heading-actions">{children}</div>
    </section>
  );
}
