// Settings tab that orders, renames, removes and adds the sections of the sidebar; NavigationPanel draws it from the draft.
import { Component } from '../core/Component.js';

export class NavigationSettings extends Component {
  drawNavigation() {
    if (this.state.settingsDraft?.navigation) this.app.view.refresh('settings-navigation');
  }
}
