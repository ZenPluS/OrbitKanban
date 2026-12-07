// Editor of a to-do card: title, note, checklist and color; todoPage.save reads the form back when it is submitted.
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button, Checkbox } from '@fluentui/react-components';
import { TodoLists } from '../shared.js';
import { RichEditor } from '../controls/RichEditor.jsx';
import { ColorControl } from '../kit/ColorControl.jsx';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const SHORTCUTS = { b: 'bold', i: 'italic', u: 'underline' };

// Checklist row; its editable text and checkbox keep what the user changed, the save reads them from the page.
function TodoEditorItem({ item, onRemove }) {
  const app = useApp(), { t } = useText();
  const paste = event => {
    event.preventDefault();
    const html = event.clipboardData.getData('text/html');
    if (html) document.execCommand('insertHTML', false, app.richText.sanitize(html));
    else document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  };
  return (
    <div className="todo-editor-item" data-item-id={item.id}>
      <Checkbox aria-label={t("Completed")} defaultChecked={item.done} />
      <div className="editable todo-item-text" contentEditable="true" role="textbox" aria-label={t("Checklist item")} data-placeholder={t("Checklist item")}
        onPaste={paste} onDrop={event => event.preventDefault()} dangerouslySetInnerHTML={item.content} />
      <Button type="button" appearance="subtle" data-remove-item="" title={t("Remove item")} aria-label={t("Remove item")} icon={<Icon name="close" />} onClick={() => onRemove(item.id)} />
    </div>
  );
}

export function TodoEditor({ card, existing }) {
  const app = useApp(), { t } = useText(), page = app.todoPage, list = useRef(null);
  const row = item => ({ id: item.id, done: item.done, content: { __html: page.noteHtml(item) } });
  const [items, setItems] = useState(() => card.items.map(row)), [color, setColor] = useState(card.color), [formatting, setFormatting] = useState(false);
  const add = () => {
    if (items.length >= TodoLists.ITEM_LIMIT) app.notifier.notify("Too many checklist items.", true);
    else flushSync(() => setItems([...items, row({ id: app.uid(), text: '', done: false })]));
    list.current.lastElementChild?.querySelector('.todo-item-text').focus();
  };
  const remove = id => flushSync(() => setItems(current => current.filter(item => item.id !== id)));
  const shortcut = event => {
    if (!event.target.matches('#todo-note-editor, .todo-item-text')) return;
    const command = SHORTCUTS[event.key.toLowerCase()];
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && command) {
      event.preventDefault();
      document.execCommand(command, false);
    }
  };
  const submit = app.notifier.action(event => {
    event.preventDefault();
    return page.save(event.currentTarget, card, existing);
  });
  return (
    <form id="todo-form" style={page.cardStyle(color)} onSubmit={submit} onKeyDown={shortcut}>
      <div className="todo-form-header">
        <label className="field"><span className="sr-only">{t("Title")}</span><input name="title" maxLength={TodoLists.TITLE_MAX} defaultValue={card.title} placeholder={t("Title")} autoComplete="off" /></label>
        <Button type="button" appearance="subtle" data-close="" aria-label={t("Close")} icon={<Icon name="close" />} />
      </div>
      <div className="todo-form-fields">
        <RichEditor id="todo-note-editor" label="Note" html={page.noteHtml(card)} toolbarHidden={!formatting} placeholder={t("Note")} />
        <fieldset className="todo-editor-items">
          <legend>{t("Checklist")}</legend>
          <div id="todo-editor-items" ref={list}>{items.map(item => <TodoEditorItem key={item.id} item={item} onRemove={remove} />)}</div>
          <Button type="button" appearance="subtle" size="small" id="todo-add-item" icon={<Icon name="plus" />} onClick={add}>{t("Add item")}</Button>
        </fieldset>
      </div>
      <div className="todo-form-footer">
        <Button type="button" appearance="subtle" id="todo-format" aria-label={t("Formatting")} title={t("Formatting")} aria-expanded={String(formatting)} icon={<u>{t("A")}</u>} onClick={() => flushSync(() => setFormatting(!formatting))} />
        <ColorControl color={color} label={t("Card")} id="todo-color" onColor={value => flushSync(() => setColor(value))} />
        <span className="spacer" />
        <Button type="button" appearance="subtle" data-close="">{t("Cancel")}</Button>
        <Button type="submit" appearance="subtle">{t("Save card")}</Button>
      </div>
    </form>
  );
}
