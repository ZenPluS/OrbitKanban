// Saved views dialog: saves the current filters, sorting and columns under a name and lists the views to open, update or delete.
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function SavedViewsDialog() {
  const app = useApp(), { t, fill } = useText(), savedViews = app.state.data.settings.savedViews || [];
  const save = app.notifier.action(async event => {
    event.preventDefault();
    await app.savedViews.saveSavedView(new FormData(event.currentTarget).get('name'));
  });
  const act = app.notifier.action(event => {
    const button = event.target.closest('[data-view-action]');
    if (button) return app.savedViews.savedViewAction(button.dataset.viewAction, button.dataset.viewId);
  });
  return (
    <>
      <div className="modal-heading"><div><div className="eyebrow">{t("TASK")}</div><h2>{t("Saved views")}</h2></div><button type="button" className="icon-button" data-close="" aria-label={t("Close")}><Icon name="close" /></button></div>
      <p className="section-description">{t("Save filters, sorting and columns to reapply them in one click. Views belong to this organization only.")}</p>
      <p className="filter-note">{t("A view for every release date is created automatically: you find them in the views menu, under “Upcoming releases” and “Past releases”.")}</p>
      <form id="saved-view-form" className="form-grid" onSubmit={save}><label className="field full">{t("View name")}<input name="name" maxLength={60} required autoComplete="off" placeholder={t("e.g. Next release")} /></label><div className="modal-actions full"><span className="spacer" /><button type="submit" className="button primary">{t("Save current view")}</button></div></form>
      <div className="saved-view-list" id="saved-view-list" onClick={act}>
        {savedViews.length ? savedViews.map(saved => (
          <article key={saved.id} className="saved-view-item"><div className="saved-view-info"><strong>{saved.name}</strong><small>{app.savedViews.savedViewSummary(saved)}</small></div><button type="button" className="button small primary" data-view-action="apply" data-view-id={saved.id}>{t("Open")}</button><button type="button" className="button small" data-view-action="update" data-view-id={saved.id}>{t("Update")}</button><button type="button" className="button small danger" data-view-action="delete" data-view-id={saved.id} aria-label={fill("Delete view {0}", saved.name)}><Icon name="close" /></button></article>
        )) : <p className="backup-empty">{t("You have not saved any views yet.")}</p>}
      </div>
    </>
  );
}
