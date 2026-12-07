// Platform column editor: the code or link of the record on its platform, with a live preview of the link it opens.
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PlatformLinks } from '../shared.js';
import { useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { boxProps, controlProps } from './FieldProps.js';
import { FieldError } from './FieldError.jsx';
import { RequiredText } from './RequiredText.jsx';
import { useFormCode } from './FormCode.js';

function Preview({ field, text, input }) {
  const { t, fill } = useText(), code = useFormCode()?.trim();
  const url = text && PlatformLinks.platformLink(field, /^[a-z][a-z\d+.-]*:\/\//i.test(text) || field.template ? text : PlatformLinks.normalizeUrl(text));
  const applyCode = () => {
    input.current.value = code;
    input.current.dispatchEvent(new Event('input', { bubbles: true }));
    input.current.focus();
  };
  let content;
  if (url) content = <a className="portal-link" href={url} data-open-url="">{url}<Icon name="external" /></a>;
  else if (text) content = <span className="portal-error">{t(field.template ? "The link must start with http:// or https://." : "Enter a valid web address.")}</span>;
  else if (field.template && code) content = <button type="button" className="button small subtle" data-use-code="" onClick={applyCode}>{fill("Use the portal code {0}", code)}</button>;
  else content = t(field.template ? "Enter the code on this platform or a full link." : "Enter the full web address.");
  return <small className="platform-preview" aria-live="polite">{content}</small>;
}

export function PlatformField({ field, value, box }) {
  const { t } = useText(), input = useRef(null), [text, setText] = useState(() => String(value ?? '').trim());
  return (
    <div {...boxProps(box, 'field platform-field')}>
      <label htmlFor={`platform-${field.id}`}><RequiredText box={box}>{field.name}</RequiredText></label>
      <input ref={input} id={`platform-${field.id}`} name={field.id} maxLength={2000} spellCheck="false" autoComplete="off" defaultValue={value ?? ''} placeholder={field.template ? t("Code on the platform or full link") : 'https://'} data-platform-field={field.id} {...controlProps(box)}
        onInput={event => { const next = event.currentTarget.value.trim(); flushSync(() => setText(next)); }} />
      <Preview field={field} text={text} input={input} />
      <FieldError box={box} />
    </div>
  );
}
