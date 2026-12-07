// One sidebar section: icon, duplicate alert, name and, for task lists, the task counter.
import { NavigationSections } from '../shared.js';
import { useApp } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function NavigationButton({ section, active, alert }) {
  const app = useApp(), { id, name, type } = section, index = NavigationSections.typeIndex(type);
  const label = alert ? app.transfer.fillText(index ? "{0} associations with a duplicate incident" : "{0} tasks with a duplicate incident", alert) : '';
  return (
    <button className={active ? 'nav-button active' : 'nav-button'} data-view={index} data-section={id} title={app.sidebar.sidebarCollapsed ? name : undefined} onClick={app.notifier.action(() => app.sections.open(id))}>
      <span className="nav-icon">
        <Icon name={app.sections.iconName(type)} />
        {alert ? <span className="nav-alert" title={label}><span aria-hidden="true">{alert}</span><span className="sr-only">{label}</span></span> : null}
      </span>
      <span className="nav-label">{name}</span>
      {index === 0 && <span className="nav-count">{app.sections.taskCount(section)}</span>}
    </button>
  );
}
