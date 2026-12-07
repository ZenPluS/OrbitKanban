// Milestone timeline: the next release brought into view and the day change that moves it.
import { Component } from '../core/Component.js';
import { Common } from '../shared.js';

export class MilestoneView extends Component {
  constructor(app) {
    super(app);
    this.revealNextMilestone = this.revealNextMilestone.bind(this);
    this.refreshMilestoneDate = this.refreshMilestoneDate.bind(this);
  }
  revealNextMilestone() {
    const scroll = this.$('.milestone-scroll'), column = this.$('#next-release-milestone');
    if (!scroll || !column) return;
    const target = column.getBoundingClientRect(), viewport = scroll.getBoundingClientRect();
    scroll.scrollLeft += target.left - viewport.left - Math.max(0, (scroll.clientWidth - target.width) / 2);
    scroll.scrollTop = 0;
  }
  refreshMilestoneDate() {
    if (this.state.view !== 2 || !this.state.data || this.state.saving || this.state.organizationBusy || this.$('#modal').open || this.state.milestoneDay === Common.today()) return;
    this.app.shell.rerenderPreservingView();
  }
  install() {
    setInterval(this.refreshMilestoneDate, 60000);
    document.addEventListener('visibilitychange', this.refreshMilestoneDate);
  }
}