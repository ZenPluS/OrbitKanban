// Attachment panel inside the task editor: files are added to a saved task right away and deleted after an overlay confirmation.
import { useEffect } from 'react';
import { useApp, useText } from '../view/AppContext.js';
import { boxProps } from '../controls/FieldProps.js';
import { AttachmentDropzone } from './AttachmentDropzone.jsx';
import { AttachmentFiles } from './AttachmentFiles.jsx';
import { useAttachmentListing } from './AttachmentListing.js';

export function TaskAttachmentSection({ task, saved, box }) {
  const app = useApp(), { t, term, fill } = useText(), [listing, , load] = useAttachmentListing(task.id, 'pending');
  useEffect(() => { if (saved) load(); }, []);
  const add = async files => {
    await app.attachments.add(task.id, files);
    await load();
  };
  const click = event => {
    const open = event.target.closest('[data-attachment-open]');
    if (open) app.notifier.action(() => app.attachments.openFile(task.id, open.dataset.attachmentOpen))();
    const remove = event.target.closest('[data-attachment-delete]');
    if (remove) app.modal.confirmOverlay("Delete attachment?", fill("Delete {0} permanently?", remove.dataset.attachmentDelete), async () => {
      await app.attachments.remove(task.id, remove.dataset.attachmentDelete);
      app.notifier.notify("Attachment deleted.");
      await load();
    });
  };
  return (
    <section {...boxProps(box, 'task-attachment-section')} data-task-attachment-section={task.id} onClick={click}>
      <h3 className="task-form-section-title">{term("Attachments")}</h3>
      {saved ? (
        <>
          <AttachmentDropzone className="task-attachment-dropzone" inputClassName="task-attachment-input" onAdd={add} />
          <AttachmentFiles className="attachment-files task-attachment-files" listing={listing} />
        </>
      ) : <p className="muted">{t("Save this task before adding attachments.")}</p>}
    </section>
  );
}
