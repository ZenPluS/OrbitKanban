// In-app guide view: the contents model, search and section marking of GuidePage.
import { Component } from '../core/Component.js';
import { ColumnSchema, GuideContent, NavigationSections } from '../shared.js';

export class GuideView extends Component {
  constructor(app) {
    super(app);
    this.openGuide = this.openGuide.bind(this);
  }
  // ---- In-app guide (view 5): content and texts come from GuideContent, translated as exact terms ----
  foldText = text => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
  fillTerm = (text, value) => this.term(text).replaceAll('{0}', () => String(value));
  // A translated guide text split into plain strings, { strong } runs, { keys } shown as kbd and { code } values.
  guideInline(text) {
    const keys = new Set(GuideContent.keyWords().map(this.term));
    const ticks = segment => segment.split(/`([^`]+)`/g).map((part, index) => {
      if (!(index % 2)) return part;
      const parts = part.split('+');
      return parts.every(key => GuideContent.isLiteralKey(key) || keys.has(key)) ? { keys: parts } : { code: part };
    }).filter(part => part !== '');
    return this.term(text).split(/\*\*(.+?)\*\*/g).flatMap((part, index) => index % 2 ? [{ strong: ticks(part) }] : ticks(part));
  }
  // The text a reader sees for a guide text, which the search looks into.
  #guidePlain = text => this.term(text).replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
  // Settings tabs are resolved from the saved settings, so a leftover draft never adds or hides a destination.
  #guideSettingsTarget(id) {
    const fixed = this.app.settings.settingsTabs.find(tab => tab.id === id);
    if (fixed) return this.t(fixed.label);
    const field = ColumnSchema.schemaOf(this.state.data.settings, 'tasks').find(item => item.catalog === id && ['select', 'multiselect'].includes(item.type));
    return field ? this.t(field.name) : '';
  }
  // Sections with their destinations, and the topics hidden by the search: a match in a section heading keeps all its topics.
  guideModel() {
    const query = this.foldText(this.state.guideQuery.trim()), found = text => this.foldText(text).includes(query);
    let shown = 0;
    const sections = GuideContent.sections.map(section => {
      const name = section.tab === undefined ? this.term(section.title) : this.app.sections.nameOf(NavigationSections.typeOf(section.tab));
      const whole = !query || found(name + this.#guidePlain(section.summary));
      const shortcuts = section.shortcuts?.map(([combos, description]) => ({ combos, description, hidden: !whole && !found(combos.map(keys => keys.map(this.term).join('+')).join('/') + this.#guidePlain(description)) }));
      const topics = section.topics?.map(topic => ({ ...topic, hidden: !whole && !found(this.term(topic.title) + (topic.desktop ? this.term("Desktop app only") : '') + topic.items.map(this.#guidePlain).join('')) }));
      const visible = (shortcuts || topics).filter(entry => !entry.hidden).length;
      shown += visible;
      const go = (section.go || []).map(target => target.view !== undefined
        ? { view: target.view, label: this.app.sections.list().some(item => item.type === NavigationSections.typeOf(target.view)) ? this.app.sections.nameOf(NavigationSections.typeOf(target.view)) : '' }
        : { settings: target.settings, label: this.#guideSettingsTarget(target.settings) }).filter(target => target.label);
      return { id: section.id, icon: section.icon, family: section.family, name, summary: section.summary, shortcuts, topics, go, hidden: !visible };
    });
    return { sections, shown, status: query ? this.fillTerm("Matching topics: {0}", shown) : '' };
  }
  renderGuide() {
    this.app.view.refresh('guide');
  }
  search(query) {
    this.state.guideQuery = query;
    this.state.guidePinned = null;
    this.renderGuide();
  }
  goTo(target) {
    if (target.settings) this.app.settings.openSettingsTab(target.settings);
    else this.app.notifier.action(() => this.app.sections.openType(NavigationSections.typeOf(Number(target.view))))();
  }
  showGuideSection(id) {
    const section = document.getElementById(`guide-${id}`);
    if (!section || section.hidden) return;
    section.scrollIntoView({ block: 'start' });
    section.querySelector('h2').focus({ preventScroll: true });
    this.state.guidePinned = { id, scrollTop: this.$('#content').scrollTop };
    this.markGuideSection();
  }
  // The contents entry follows the section at the top of the page; a section chosen from the contents stays marked until the page scrolls.
  markGuideSection() {
    const content = this.$('#content');
    if (this.state.view !== 5 || !this.$('#guide-page')) return;
    const sections = [...document.querySelectorAll('.guide-section:not([hidden])')];
    let current = sections[0]?.dataset.guideId;
    if (this.state.guidePinned && this.state.guidePinned.scrollTop === content.scrollTop && sections.some(section => section.dataset.guideId === this.state.guidePinned.id)) current = this.state.guidePinned.id;
    else {
      this.state.guidePinned = null;
      // The last sections can never scroll up to the reading line: over the final stretch it slides to the bottom edge,
      // so each of them is marked in turn and the last one is marked at the end of the page.
      const base = Math.min(160, content.clientHeight / 3), maxScroll = content.scrollHeight - content.clientHeight;
      const stretch = Math.min(maxScroll, content.clientHeight - base);
      const progress = stretch > 0 ? Math.min(1, Math.max(0, 1 - (maxScroll - content.scrollTop) / stretch)) : 0;
      const line = content.getBoundingClientRect().top + base + (content.clientHeight - base - 2) * progress;
      for (const section of sections) if (section.getBoundingClientRect().top <= line) current = section.dataset.guideId;
    }
    const previous = document.querySelector('.guide-nav-link.active')?.dataset.guideSection;
    document.querySelectorAll('.guide-nav-link').forEach(link => {
      const active = link.dataset.guideSection === current;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    });
    // Scrolls only the contents list, never the page, so the marked entry stays visible in both layouts.
    const nav = this.$('.guide-nav'), link = document.querySelector('.guide-nav-link.active');
    if (!link || current === previous) return;
    const navBox = nav.getBoundingClientRect(), box = link.getBoundingClientRect();
    if (box.left < navBox.left) nav.scrollLeft -= navBox.left - box.left + 8;
    else if (box.right > navBox.right) nav.scrollLeft += box.right - navBox.right + 8;
    if (box.top < navBox.top) nav.scrollTop -= navBox.top - box.top + 8;
    else if (box.bottom > navBox.bottom) nav.scrollTop += box.bottom - navBox.bottom + 8;
  }
  #guideScrollFrame = 0;
  openGuide() {
    if (this.state.view === 5) { this.$('#guide-search')?.focus(); return; }
    this.state.view = 5;
    this.app.shell.render();
  }
  install() {
    this.$('#content').addEventListener('scroll', () => {
      if (this.state.view !== 5 || this.#guideScrollFrame) return;
      this.#guideScrollFrame = requestAnimationFrame(() => { this.#guideScrollFrame = 0; this.markGuideSection(); });
    }, { passive: true });
  }
}
