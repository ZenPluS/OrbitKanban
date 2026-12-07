// Font family and text size settings.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { TaskOrder, Typography } from '../shared.js';
import { FontSizePanel } from './FontSizePanel.jsx';

export class FontSettings extends Component {
  fontSizeLabels = {
    base: ["General text", "Top bar, buttons, statistics, filters, settings and messages."],
    sidebar: ["Sidebar", "Organization, views and details in the sidebar."],
    headings: ["Page headings", "Eyebrow, title and description at the top of each view."],
    tables: ["Tables", "Rows and columns of the task list and linked issues."],
    milestones: ["Milestone view", "Roadmap dates, milestones and cards."],
    kanban: ["Kanban view", "Board columns and cards."],
    dialogs: ["Dialogs", "Task and issue editing, confirmations and import."]
  };
  fontPresets = [[85, "Compact"], [100, 'Standard'], [115, "Large"], [130, "Extra large"]];
  #sampleTask() {
    const { statuses, urgencies } = this.state.data.settings;
    return this.state.data.tasks.find(task => task.releaseDate && !task.hidden && this.app.richText.plain(task.description)) || this.state.data.tasks.find(task => task.releaseDate) || this.state.data.tasks[0] || {
      id: 'font-sample', code: 'PRJ-1042', sequence: 1, description: this.t("Example: prepare the release and update the documentation."), notes: '',
      releaseDate: new Date().toLocaleDateString('en-CA'), statusId: statuses[Math.min(1, statuses.length - 1)]?.id || '', urgencyId: urgencies[0]?.id || '', effortHours: 12, hidden: false
    };
  }
  // What the live samples show: the workspace as it is when the panel opens.
  sampleData() {
    const settings = this.state.data.settings, tasks = this.state.data.tasks, task = this.#sampleTask(), status = this.statusOf(task);
    return {
      task, status,
      color: task.releaseDate ? TaskOrder.dateColor(task.releaseDate) : '#929bb2',
      group: tasks.includes(task) ? tasks.filter(item => item.releaseDate === task.releaseDate) : [task],
      visibleTasks: this.app.presenter.visibleTasks().length,
      navigation: settings.navigation.slice(0, 3).map(section => ({ ...section, count: section.type === 'tasks' ? this.app.sections.taskCount(section) : 0 })),
      heading: this.app.sections.nameOf('tasks', settings),
      statusCount: tasks.filter(item => item.statusId === status.id).length
    };
  }
  fontSizePanel() { return this.app.view.markup(createElement(FontSizePanel)); }
  paintFontFamily(value = Typography.DEFAULT_FONT_FAMILY) {
    const font = Typography.FONT_FAMILIES.find(font => font.id === value);
    if (!font) throw new Error(this.t("Invalid font."));
    document.documentElement.style.fontFamily = font.css;
    if (font.bundled) document.fonts.load(`400 14px "${font.name}"`).then(faces => {
      if (!faces.length) throw new Error(`Missing font face: ${font.name}`);
    }).catch(error => {
      console.error('Portable font load failed:', error);
      this.app.notifier.notify(this.t("Unable to load the bundled font. Check the app files or choose another font.") + ` (${font.name})`, true);
    });
  }
  setFontFamily(value) {
    this.state.settingsDraft.fontFamily = value;
    this.paintFontFamily(value);
    this.#changed();
  }
  setFontSize(id, value) {
    this.#draftSizes()[id] = Typography.clampFontSize(id, value);
    this.#changed();
  }
  applyFontPreset(value) {
    const sizes = this.#draftSizes();
    for (const { id } of Typography.FONT_SIZE_PARTS) sizes[id] = Typography.clampFontSize(id, value);
    this.#changed();
  }
  wireFontSizes() {
    this.app.view.refresh('settings-fonts');
    this.app.shell.paintFontSizes(this.state.settingsDraft.fontSizes || Typography.defaultFontSizes());
  }
  #draftSizes = () => (this.state.settingsDraft.fontSizes ??= Typography.defaultFontSizes());
  #changed() {
    this.wireFontSizes();
    this.app.settings.refreshSettingsState();
  }
}