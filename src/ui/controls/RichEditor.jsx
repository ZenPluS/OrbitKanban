// Rich text editor of the forms: Fluent's formatting toolbar over a sanitized editable area, read back through its innerHTML on save.
import { useRef, useState } from 'react';
import { Toolbar, ToolbarButton, useFieldControlProps_unstable } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { FieldBox } from '../kit/FieldBox.jsx';
import { requiredProps } from './FieldProps.js';

// Formatting commands with their names and button faces, also drawn by the form designer's preview of the editor.
export const RICH_COMMANDS = [
  ['bold', "Bold", t => <b>{t("B")}</b>],
  ['italic', "Italic", t => <i>{t("I")}</i>],
  ['underline', "Underline", t => <u>{t("U")}</u>],
  ['insertUnorderedList', "Bulleted list", t => t("• List")],
  ['insertOrderedList', "Numbered list", t => t("1. List")],
  ['removeFormat', "Clear formatting", t => t("Tx")]
];

// Drawn inside the Field, which gives the editable area its label, required state and error description.
function RichArea({ id, html, box, disabled, toolbarHidden, placeholder }) {
  const app = useApp(), { t } = useText(), editor = useRef(null);
  // The editable area owns its content after the first render, so later renders never reset what the user typed.
  const [content] = useState(() => ({ __html: app.richText.sanitize(html) }));
  const control = useFieldControlProps_unstable({ id, ...requiredProps(box) }, { supportsLabelFor: false, supportsRequired: false });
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
    <div className="rich-editor">
      <Toolbar size="small" className="rich-toolbar" data-editor={id} aria-label={t("Formatting")} hidden={toolbarHidden}>
        {RICH_COMMANDS.map(([command, title, face]) => (
          <ToolbarButton key={command} type="button" data-command={command} title={t(title)} aria-label={t(title)} disabled={disabled} onMouseDown={event => event.preventDefault()} onClick={() => run(command)}>{face(t)}</ToolbarButton>
        ))}
      </Toolbar>
      <div {...control} ref={editor} className="editable" contentEditable={!disabled} aria-disabled={disabled === undefined ? undefined : String(disabled)} role="textbox" aria-multiline="true" data-placeholder={placeholder}
        onPaste={paste} onDrop={event => event.preventDefault()} dangerouslySetInnerHTML={content} />
    </div>
  );
}

// disabled (bulk edit) turns the editing off and states it with aria-disabled; editors without the prop are always editable.
// toolbarHidden and placeholder (the to-do card editor) hide the formatting buttons and label the empty editable area.
export function RichEditor({ id, label, html, translateLabel = true, box, disabled, toolbarHidden, placeholder }) {
  const { t } = useText();
  return (
    <FieldBox box={box} className="rich-field full" label={translateLabel ? t(label) : label} labelId={`${id}-label`}>
      <RichArea id={id} html={html} box={box} disabled={disabled} toolbarHidden={toolbarHidden} placeholder={placeholder} />
    </FieldBox>
  );
}
