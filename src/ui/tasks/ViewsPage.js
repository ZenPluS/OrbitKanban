// Catalog of the organization's saved views and automatic release views: drawn by ViewsCatalog, opened from here.
import { Component } from '../core/Component.js';

export class ViewsPage extends Component {
  renderViews() {
    this.app.view.refresh('views');
  }
  openView(kind, id) {
    return this.app.notifier.action(async () => {
      const exists = kind === 'saved' ? (this.state.data.settings.savedViews || []).some(saved => saved.id === id) : this.app.savedViews.releaseViewIds(this.app.savedViews.releaseViewGroups(true)).includes(id);
      if (!exists) throw new Error(this.t("The saved view no longer exists."));
      await this.app.sections.openType('tasks', kind === 'saved' ? id : '');
      if (kind === 'saved') await this.app.savedViews.applySavedView(id);
      else { this.state.showHidden = true; this.app.savedViews.applyReleaseView(id); }
    })();
  }
}
