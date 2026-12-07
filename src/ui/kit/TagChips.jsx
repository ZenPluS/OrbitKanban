// Tags of a task as colored labels.
import { useApp } from '../view/AppContext.js';
import { Pill } from './Pill.jsx';

export function TagChips({ task }) {
  const app = useApp();
  return <span className="tag-chips">{app.presenter.tagsOf(task).map(tag => <Pill key={tag.id} name={tag.name} color={tag.color} extra="tag-pill" />)}</span>;
}
