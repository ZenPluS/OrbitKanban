// Drop area and file picker of the attachment panels; the input stays disabled while the chosen files upload.
import { useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';

// onAdd(files) uploads files that passed attachments.validate and refreshes the panel.
export function AttachmentDropzone({ id, className, inputId, inputClassName, onAdd }) {
  const app = useApp(), { t } = useText(), [dragging, setDragging] = useState(false), [uploading, setUploading] = useState(false);
  const add = async files => {
    if (!files.length) return;
    app.attachments.validate(files);
    setUploading(true);
    try { await onAdd(files); } finally { setUploading(false); }
  };
  const choose = app.notifier.action(async event => {
    const input = event.currentTarget;
    await add([...input.files]);
    input.value = '';
  });
  const drop = app.notifier.action(async event => {
    event.preventDefault();
    setDragging(false);
    await add([...(event.dataTransfer?.files || [])]);
  });
  const dragOver = event => {
    event.preventDefault();
    setDragging(true);
  };
  const dragLeave = event => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); };
  return (
    <label className={classes('attachment-dropzone', className, dragging && 'is-dragging', uploading && 'is-uploading')} id={id} onDragOver={dragOver} onDragLeave={dragLeave} onDrop={drop}>
      <input type="file" id={inputId} className={inputClassName} accept={app.attachments.accept} multiple disabled={uploading} onChange={choose} />
      <span className="attachment-drop-icon"><Icon name="transfer" /></span>
      <strong>{t("Drop files here or choose files")}</strong>
      <small>{t("TXT, JSON, PDF, DOCX, PPTX, CSV, HTML, JS, SQL and XLSX · up to 100 MB per file")}</small>
    </label>
  );
}
