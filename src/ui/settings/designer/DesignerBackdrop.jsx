// Blurred picture of the app behind the form designer: the navigation rail and the first rows of the task list.
import { useApp } from '../../view/AppContext.js';
import { Icon } from '../../view/Icon.jsx';
import { Pill } from '../../kit/Pill.jsx';

export function DesignerBackdrop({ session }) {
  const app = useApp(), tasks = session.backdrop;
  return (
    <div className="designer-ghost-app">
      <div className="designer-ghost-rail">{['tasks', 'link', 'flag', 'kanban'].map(name => <span key={name}><Icon name={name} /></span>)}</div>
      <div className="designer-ghost-main">
        <div className="designer-ghost-heading"><strong>{app.sections.nameOf('tasks')}</strong><span className="button primary"><Icon name="plus" /></span></div>
        <div className="designer-ghost-table">
          {tasks.length ? tasks.map(task => {
            const status = app.formDesigner.statusOf(task);
            return <div className="designer-ghost-row" key={task.id}><b>{task.code || '—'}</b><span>{app.richText.plain(task.description || '').slice(0, 90)}</span><Pill name={status.name} color={status.color} /><span>{app.presenter.formatDate(task.releaseDate)}</span></div>;
          }) : Array.from({ length: 10 }, (_, index) => <div className="designer-ghost-row" key={index}><i /><i /><i /><i /></div>)}
        </div>
      </div>
    </div>
  );
}
