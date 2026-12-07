// Attachment manager opened from the task list: the files of one task, added by drop or picker and deleted after a confirmation.
import { useEffect } from 'react';
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { AttachmentDropzone } from './AttachmentDropzone.jsx';
import { AttachmentFiles } from './AttachmentFiles.jsx';
import { useAttachmentListing } from './AttachmentListing.js';

export function AttachmentManager({ task }) {
  const app = useApp(), { t, fill } = useText(), [listing, setListing, load] = useAttachmentListing(task.id, 'loading', () => app.$('#modal').open);
  useEffect(() => { load(); }, []);
  const add = async files => {
    await app.attachments.add(task.id, files);
    setListing({ status: 'loading', files: [] });
    await load();
  };
  const click = event => {
    const open = event.target.closest('[data-attachment-open]');
    if (open) {
      event.preventDefault();
      event.stopPropagation();
      app.notifier.action(() => app.attachments.openFile(task.id, open.dataset.attachmentOpen))();
      return;
    }
    const remove = event.target.closest('[data-attachment-delete]');
    if (remove) {
      event.preventDefault();
      event.stopPropagation();
      const name = remove.dataset.attachmentDelete;
      app.modal.confirmDialog("Delete attachment?", fill("Delete {0} permanently?", name), async () => {
        await app.attachments.remove(task.id, name);
        app.notifier.notify("Attachment deleted.");
      }, () => app.attachments.open(task));
    }
  };
  return (
    <section id="attachment-manager" data-task-id={task.id} onClick={click}>
      <DialogHeading eyebrow={t("TASK ATTACHMENTS")} title={fill("Attachments for {0}", task.code || t("Uncoded task"))} />
      <AttachmentDropzone id="attachment-dropzone" inputId="attachment-input" onAdd={add} />
      <AttachmentFiles className="attachment-files" listing={listing} />
      <div className="modal-actions"><span className="spacer" /><Button type="button" data-close="">{t("Close")}</Button></div>
    </section>
  );
}
