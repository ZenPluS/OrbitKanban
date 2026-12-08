// Collapsible sidebar with its animation and saved state.
import { Component } from '../core/Component.js';

export class Sidebar extends Component {
  constructor(app) {
    super(app);
    this.toggleSidebar = this.toggleSidebar.bind(this);
  }
  // The sidebar can fold into a column of icons so the views get more space; the choice is kept on this device.
  #SIDEBAR_COLLAPSED_KEY = 'orbitkanban.sidebarCollapsed';
  sidebarCollapsed = (() => { try { return localStorage.getItem(this.#SIDEBAR_COLLAPSED_KEY) === '1'; } catch { return false; } })();
  sidebarReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  sidebarAnimations = [];
  // The sidebar components read the collapsed state; the page classes move the layout.
  applySidebar() {
    document.documentElement.classList.toggle('sidebar-collapsed', this.sidebarCollapsed);
    document.documentElement.classList.toggle('sidebar-right', this.state.data.settings.sidebarPosition === 'right');
  }
  toggleSidebar() {
    const focused = document.activeElement;
    const sidebar = this.$('#sidebar'), main = this.$('main');
    const previousLeft = main.getBoundingClientRect().left, previousWidth = sidebar.getBoundingClientRect().width;
    this.sidebarAnimations.forEach(animation => animation.cancel());
    this.sidebarAnimations = [];
    this.sidebarCollapsed = !this.sidebarCollapsed;
    try { if (this.sidebarCollapsed) localStorage.setItem(this.#SIDEBAR_COLLAPSED_KEY, '1'); else localStorage.removeItem(this.#SIDEBAR_COLLAPSED_KEY); } catch {}
    const focusIn = selector => Boolean(document.querySelector(selector)?.contains(document.activeElement));
    this.app.tagMenu.closeTagMenu(focusIn('#tag-menu'));
    this.app.rowMarks.closeMarkMenu(focusIn('#mark-menu'));
    this.applySidebar();
    this.app.view.refresh('chrome');
    const nextLeft = main.getBoundingClientRect().left;
    if (!this.sidebarReducedMotion.matches) {
      // Reflow once; the desktop title bar stays fixed while the sidebar remains clipped.
      const motion = { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' };
      if (this.state.data.settings.sidebarPosition !== 'right' && !this.app.themePainter.customTitleBar()) {
        const slide = main.animate([{ transform: `translateX(${previousLeft - nextLeft}px)` }, { transform: 'translateX(0)' }], motion);
        this.sidebarAnimations.push(slide);
        // The task table anchors its highlight wash where it sits on screen; while main slides it measures the old place.
        const settle = () => this.app.view.refresh('task-table');
        slide.finished.then(settle, settle);
      }
      if (!this.sidebarCollapsed) {
        const right = this.state.data.settings.sidebarPosition === 'right';
        const hidden = Math.max(0, right ? sidebar.getBoundingClientRect().width - previousWidth : nextLeft - previousLeft);
        const clip = right ? `inset(0 0 0 ${hidden}px)` : `inset(0 ${hidden}px 0 0)`;
        this.sidebarAnimations.push(sidebar.animate([{ clipPath: clip }, { clipPath: 'inset(0 0 0 0)' }], motion));
      }
      this.sidebarAnimations.push(sidebar.animate([{ opacity: 0.4 }, { opacity: 1 }], motion));
    }
    if (sidebar.contains(focused) && !focused.getClientRects().length) this.$('#sidebar-toggle').focus({ preventScroll: true });
    this.app.colorPicker.positionColorPicker();
  }
  install() {
    this.sidebarReducedMotion.addEventListener('change', () => {
      if (this.sidebarReducedMotion.matches) this.sidebarAnimations.forEach(animation => animation.cancel());
    });
    // Set before the first render so a collapsed sidebar does not flash open; render() applies the rest.
    document.documentElement.classList.toggle('sidebar-collapsed', this.sidebarCollapsed);
    new ResizeObserver(this.app.colorPicker.positionColorPicker).observe(this.$('main'));
  }
}
