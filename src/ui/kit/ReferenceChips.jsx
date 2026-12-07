// Chips of the tasks referenced by a predecessor or successor column; interactive chips open the task.
import { useApp } from '../view/AppContext.js';

export function ReferenceChips({ tasks, interactive = true }) {
  const app = useApp();
  return tasks.map(task => {
    const style = { '--pill': app.statusOf(task).color }, title = app.cells.referenceTitle(task), label = app.cells.referenceLabel(task);
    return interactive ? <button key={task.id} type="button" className="reference-chip" data-open-reference={task.id} style={style} title={title}>{label}</button>
      : <span key={task.id} className="reference-chip" style={style} title={title}>{label}</span>;
  });
}
