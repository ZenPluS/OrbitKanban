// Label text followed by the required mark, wrapped like the legacy required marking.
import { useText } from '../view/AppContext.js';

export function RequiredText({ box, children }) {
  const { t } = useText();
  if (!box?.required) return children;
  const mark = <span className="required-mark" aria-hidden="true" title={t("Required")}>*</span>;
  return String(children).trim() ? <span>{children}{mark}</span> : <>{mark}{children}</>;
}
