// Catalog page of the organization's saved views and automatic release views.
import { Button } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { PageHeading } from '../kit/PageHeading.jsx';

export function ViewsCatalog() {
  const app = useApp(), { t } = useText(), { savedViews, presenter } = app;
  useRegion('views');
  const saved = app.state.data.settings.savedViews || [], groups = savedViews.releaseViewGroups(true);
  const releases = dates => dates.map(date => <CatalogRow key={date} kind="release" id={savedViews.RELEASE_VIEW + date} name={date ? presenter.formatDate(date) : t("Unassigned")} summary={app.plural(date ? groups.counts.get(date) : groups.unassigned, 'tasks')} />);
  return (
    <>
      <PageHeading title={app.sections.title('views')} subtitle="Open saved views and release views from one place." />
      <div id="views-page">
        <p className="section-description">{t("Release views include hidden tasks. Create and manage saved views from the task list.")}</p>
        <CatalogSection title={t("Saved views")}>{saved.map(view => <CatalogRow key={view.id} kind="saved" id={view.id} name={view.name} summary={savedViews.savedViewSummary(view)} />)}</CatalogSection>
        <CatalogSection title={t("Upcoming releases")}>{releases([...groups.upcoming, ...(groups.unassigned ? [''] : [])])}</CatalogSection>
        <CatalogSection title={t("Past releases")}>{releases(groups.past)}</CatalogSection>
      </div>
    </>
  );
}

function CatalogSection({ title, children }) {
  const { t } = useText();
  return (
    <section className="panel">
      <h2>{title}</h2>
      <div className="views-catalog-list">{children.length ? children : <p className="backup-empty">{t("No views available.")}</p>}</div>
    </section>
  );
}

function CatalogRow({ kind, id, name, summary }) {
  const app = useApp(), { t } = useText();
  return (
    <article className="saved-view-item">
      <div className="saved-view-info"><strong>{name}</strong><small>{summary}</small></div>
      <Button size="small" appearance="primary" data-catalog-kind={kind} data-catalog-id={id} aria-label={`${t("Open")}: ${name}`} onClick={() => app.viewsPage.openView(kind, id)}>{t("Open")}</Button>
    </article>
  );
}
