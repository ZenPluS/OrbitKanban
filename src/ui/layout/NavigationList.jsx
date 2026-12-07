// Sidebar sections with their duplicate alerts.
import { NavigationSections } from '../shared.js';
import { useApp } from '../view/AppContext.js';
import { NavigationButton } from './NavigationButton.jsx';

export function NavigationList() {
  const app = useApp(), duplicates = app.taskFilter.duplicatesOf(), current = app.sections.current();
  const alerts = [duplicates.tasks.size, duplicates.issues.size];
  return app.sections.list().map(section => <NavigationButton key={section.id} section={section} active={current?.id === section.id} alert={alerts[NavigationSections.typeIndex(section.type)]} />);
}
