// Rich text editor of the forms: formatting toolbar and a sanitized editable area, read back through its innerHTML on save.
import { useRef, useState } from 'react';
import { useApp, useText } from '../view/AppContext.js';
import { boxProps, controlProps } from './FieldProps.js';
import { FieldError } from './FieldError.jsx';
import { RequiredText } from './RequiredText.jsx';

const COMMANDS = [
  ['bold', "Bold", t => <b>{t("B")}</b>],
  ['italic', "Italic", t => <i>{t("I")}</i>],
  ['underline', "Underline", t => <u>{t("U")}</u>],
  ['insertUnorderedList', "Bulleted list", t => t("• List")],
  ['insertOrderedList', "Numbered list", t => t("1. List")],
  ['removeFormat', "Clear formatting", t => t("Tx")]
];

// disabled (bulk edit) turns the editing off and states it with aria-disabled; editors without the prop are always editable.
// toolbarHidden and placeholder (the to-do card editor) hide the formatting buttons and label the empty editable area.
export function RichEditor({ id, label, html, translateLabel = true, box, disabled, toolbarHidden, placeholder }) {
  const app = useApp(), { t } = useText(), editor = useRef(null);
  // The editable area owns its content after the first render, so later renders never reset what the user typed.
  const [content] = useState(() => ({ __html: app.richText.sanitize(html) }));
  const run = command => {
    editor.current.focus();
    document.execCommand(command, false);
  };
  const paste = event => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text/html');
    if (pasted) document.execCommand('insertHTML', false, app.richText.sanitize(pasted));
    else document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  };
  return (
    <div {...boxProps(box, 'field full')}>
      <span className="field-label" id={`${id}-label`}><RequiredText box={box}>{translateLabel ? t(label) : label}</RequiredText></span>
      <div className="rich-editor">
        <div className="rich-toolbar" data-editor={id} hidden={toolbarHidden}>
          {COMMANDS.map(([command, title, face]) => <button key={command} type="button" data-command={command} title={t(title)} onMouseDown={event => event.preventDefault()} onClick={() => run(command)}>{face(t)}</button>)}
        </div>
        <div ref={editor} id={id} className="editable" contentEditable={!disabled} aria-disabled={disabled === undefined ? undefined : String(disabled)} role="textbox" aria-multiline="true" aria-labelledby={`${id}-label`} data-placeholder={placeholder} {...controlProps(box)}
          onPaste={paste} onDrop={event => event.preventDefault()} dangerouslySetInnerHTML={content} />
      </div>
      <FieldError box={box} />
    </div>
  );
}
