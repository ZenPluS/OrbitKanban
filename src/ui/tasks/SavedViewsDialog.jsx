// Saved views dialog: saves the current filters, sorting and columns under a name and lists the views to open, update or delete.
import { Button } from '@fluentui/react-components';
import { DangerButton } from '../kit/DangerButton.jsx';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { TextInput } from '../kit/TextInput.jsx';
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
      <DialogHeading eyebrow={t("TASK")} title={t("Saved views")} />
      <p className="section-description">{t("Save filters, sorting and columns to reapply them in one click. Views belong to this organization only.")}</p>
      <p className="filter-note">{t("A view for every release date is created automatically: you find them in the views menu, under “Upcoming releases” and “Past releases”.")}</p>
      <form id="saved-view-form" className="form-grid" onSubmit={save}><FieldBox label={t("View name")} className="full"><TextInput name="name" maxLength={60} required autoComplete="off" placeholder={t("e.g. Next release")} /></FieldBox><div className="modal-actions full"><span className="spacer" /><Button type="submit" appearance="primary">{t("Save current view")}</Button></div></form>
      <div className="saved-view-list" id="saved-view-list" onClick={act}>
        {savedViews.length ? savedViews.map(saved => (
          <article key={saved.id} className="saved-view-item"><div className="saved-view-info"><strong>{saved.name}</strong><small>{app.savedViews.savedViewSummary(saved)}</small></div><Button type="button" size="small" appearance="primary" data-view-action="apply" data-view-id={saved.id}>{t("Open")}</Button><Button type="button" size="small" data-view-action="update" data-view-id={saved.id}>{t("Update")}</Button><DangerButton size="small" data-view-action="delete" data-view-id={saved.id} aria-label={fill("Delete view {0}", saved.name)} title={fill("Delete view {0}", saved.name)} icon={<Icon name="close" />} /></article>
        )) : <p className="backup-empty">{t("You have not saved any views yet.")}</p>}
      </div>
    </>
  );
}
