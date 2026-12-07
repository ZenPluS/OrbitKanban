// Files of a task attachment panel; the buttons carry the file name for the click handler of the panel.
import { useEffect, useRef, useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

// Files of the task as [listing, setListing, load]; a load that ends after the panel is gone or hidden (shown() false) is dropped.
export function useAttachmentListing(taskId, status, shown = () => true) {
  const app = useApp(), [listing, setListing] = useState({ status, files: [] }), mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const load = async () => {
    try {
      const files = await app.attachments.list(taskId);
      if (!mounted.current || !shown()) return;
      app.attachments.showCount(taskId, files.length);
      setListing({ status: 'ready', files });
    } catch (error) {
      if (!mounted.current || !shown()) return;
      console.error('Task attachments could not be loaded:', error);
      setListing({ status: 'error', files: [] });
      app.notifier.notify(error.message, true);
    }
  };
  return [listing, setListing, load];
}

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
          <button type="button" className="icon-button delete-option" data-attachment-delete={file.name} aria-label={fill("Delete attachment: {0}", file.name)} title={t("Delete attachment")}><Icon name="close" /></button>
        </li>
      ))}
    </ul>
  );
  return <div className={className} aria-live="polite">{content}</div>;
}
