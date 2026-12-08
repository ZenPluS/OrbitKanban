// File choice on Fluent's Button: the button opens the picker of the hidden native input, which keeps the id, the accepted types,
// the disabled state and the change handler that the controllers and checks use, while the visible text is the app's own instead
// of the browser's untranslated "Choose File / No file chosen". labelId names the button with its field label and its own text.
import { useRef } from 'react';
import { BarButton } from './BarButton.jsx';

export function FileButton({ id, accept, disabled, onChange, labelId, icon, children }) {
  const input = useRef(null), button = `${id}-button`;
  return (
    <>
      <BarButton id={button} disabled={disabled} icon={icon} aria-labelledby={labelId ? `${labelId} ${button}` : undefined} onClick={() => input.current.click()}>{children}</BarButton>
      <input type="file" id={id} accept={accept} hidden disabled={disabled} ref={input} onChange={onChange} />
    </>
  );
}
