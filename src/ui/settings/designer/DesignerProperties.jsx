// Properties pane of the form designer: the properties of the selected field, of the selected section or of the form.
import { DesignerFieldProperties } from './DesignerFieldProperties.jsx';
import { DesignerFormProperties } from './DesignerFormProperties.jsx';
import { DesignerSectionProperties } from './DesignerSectionProperties.jsx';

// Drawn again (with a new key) only when the controller asks for it, so inputs keep focus and text while typing.
export function DesignerProperties({ session }) {
  const { type, id } = session.selection;
  if (type === 'field') return <DesignerFieldProperties session={session} id={id} />;
  if (type === 'section') return <DesignerSectionProperties session={session} id={id} />;
  return <DesignerFormProperties session={session} />;
}
