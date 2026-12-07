// Status, urgency, highlight and tag option lists: catalogs and palette for ChoicePanels.
import { Component } from '../core/Component.js';

export class OptionListSettings extends Component {
  highlightPalette = ['#f2c94c', '#f0647a', '#5aa9f6', '#4fcf8f', '#b18cff', '#ff9f5a', '#3fd0c9', '#ff7ac6', '#9ccc65', '#7986cb', '#e57373', '#4db6ac', '#ffd54f', '#ba68c8', '#90a4ae', '#a1887f'];
  optionCatalog(key) {
    const custom = this.app.settings.choiceSettingsTabs().find(tab => tab.id === key);
    if (!custom) throw new Error(this.t("This column no longer exists."));
    return custom.field.options;
  }
  setOptionCatalog(key, list) {
    const custom = this.app.settings.choiceSettingsTabs().find(tab => tab.id === key);
    if (custom?.field.catalog) this.state.settingsDraft[custom.field.catalog] = list;
    else if (custom) custom.field.options = list;
    else throw new Error(this.t("This column no longer exists."));
  }
  // The lists are drawn by ChoicePanels; an open color picker belongs to the rows being redrawn.
  drawOptionLists() {
    this.app.colorPicker.closeColorPicker();
    this.app.view.refresh('settings-options');
  }
}
