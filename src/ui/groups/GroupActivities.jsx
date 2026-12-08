// Group activities page: search and cards with the description, progress and tasks of every group.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { PageHeading } from '../kit/PageHeading.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { GroupCard } from './GroupCard.jsx';

export function GroupActivities() {
  const app = useApp(), { t } = useText(), page = app.groupsPage;
  useRegion('groups');
  const groups = app.state.data.groups || [], tasksOf = page.tasksOf(), words = page.query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const visible = groups.filter(group => page.matches(group, tasksOf(group), words));
  const search = event => { page.query = event.target.value; page.renderGroups(); };
  return (
    <>
      <PageHeading title={app.sections.title('groups')} subtitle="Collect related tasks under a name and a description, and follow their progress together.">
        <span className="view-label">{app.plural(groups.length, 'group')}</span>
        <BarButton appearance="primary" id="new-group" icon={<Icon name="plus" />} onClick={() => app.groupEditor.groupDialog()}>{t("New group")}</BarButton>
      </PageHeading>
      <div id="groups-page">
        <TextInput id="group-search" className="group-search" type="search" autoComplete="off" value={page.query} placeholder={t("Search groups and their tasks…")} aria-label={t("Search groups and their tasks…")} contentBefore={<Icon name="search" />} onChange={search} />
        {visible.length
          ? <div className="group-grid">{visible.map(group => <GroupCard key={group.id} group={group} tasks={tasksOf(group)} />)}</div>
          : <section className="panel empty"><p>{groups.length ? t("No groups match the search.") : t("No groups yet. Create one to collect related tasks under a name and a description.")}</p></section>}
      </div>
    </>
  );
}
