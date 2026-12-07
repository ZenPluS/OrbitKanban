// Files of a task attachment panel; the buttons carry the file name for the click handler of the panel.
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

// listing.status: 'pending' (the bare text the task editor starts with), 'loading', 'error' or 'ready'.
export function AttachmentFiles({ className, listing }) {
  const app = useApp(), { t, fill } = useText();
  let content;
  if (listing.status === 'pending') content = t("Loading attachments…");
  else if (listing.status === 'loading') content = <p className="muted">{t("Loading attachments…")}</p>;
  else if (listing.status === 'error') content = <p className="muted">{t("Attachments could not be loaded. Close and try again.")}</p>;
  else if (!listing.files.length) content = <p className="muted attachment-empty">{t("No attachments yet. Drop files here or choose them from your device.")}</p>;
  else content = (
    <ul className="attachment-list">
      {listing.files.map(file => (
        <li key={file.name} className="attachment-item">
          <button type="button" className="attachment-open" data-attachment-open={file.name} title={t("Open with the system default app")}>
            <span className="attachment-file-icon" data-extension={file.extension}><Icon name="file" /><small>{file.extension.toUpperCase()}</small></span>
            <span className="attachment-file-name">{file.name}</span>
            <small className="attachment-file-size">{app.attachments.size(file.size)}</small>
          </button>
          <Button type="button" appearance="subtle" className="delete-option" data-attachment-delete={file.name} aria-label={fill("Delete attachment: {0}", file.name)} title={t("Delete attachment")} icon={<Icon name="close" />} />
        </li>
      ))}
    </ul>
  );
  return <div className={className} aria-live="polite">{content}</div>;
}
