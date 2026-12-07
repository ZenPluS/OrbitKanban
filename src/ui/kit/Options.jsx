// Options of a select over a catalog (statuses, urgencies, highlights…); the select sets value or defaultValue.
import { useText } from '../view/AppContext.js';

export function Options({ items, all }) {
  const { t } = useText();
  return (
    <>
      {all && <option value="">{t(all)}</option>}
      {items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </>
  );
}
