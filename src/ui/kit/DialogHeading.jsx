// Heading of a dialog: optional eyebrow, the title, extra controls and the close button (data-close, wired by ModalDialog).
// Other props (such as inert on the designer's picture of the task editor) go to the heading itself.
import { Button } from '@fluentui/react-components';
import { useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function DialogHeading({ eyebrow, title, titleId, close = true, className, children, ...props }) {
  const { t } = useText();
  return (
    <div {...props} className={className ? `modal-heading ${className}` : 'modal-heading'}>
      <div className="modal-title">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2 id={titleId}>{title}</h2>
      </div>
      {children}
      {close && <Button type="button" appearance="subtle" className="modal-close" data-close="" aria-label={t("Close")} icon={<Icon name="close" />} />}
    </div>
  );
}
