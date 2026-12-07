// Repository references and previews are organization settings; package bytes stay in the portable cache.
import { createElement } from 'react';
import { Component } from '../core/Component.js';
import { AppearancePacks, IconLibrary, ThemeCatalog } from '../shared.js';
import { AppearancePanel } from './AppearancePanel.jsx';

export class PackSettings extends Component {
  busy = false;
  catalog = { sources: [] };
  #unavailable = '';
  #iconKey = '';
  #themeKey = '';
  #renderedIcons;
  #renderedSelection;
  adopt(catalog, settings) {
    if (catalog) this.catalog = catalog;
    this.#iconKey = JSON.stringify(this.catalog.sources.filter(source => source.kind === 'icons').map(({ repository, manifest }) => ({ repository, manifest })));
    const official = this.catalog.sources.find(source => source.kind === 'themes' && source.repository === AppearancePacks.OFFICIAL[1].repository);
    const themeKey = JSON.stringify(official?.manifest);
    if (official?.manifest && themeKey !== this.#themeKey) {
      ThemeCatalog.setExternalThemes(AppearancePacks.validate(official.manifest, 'themes').packs.flatMap(pack => pack.themes));
      this.#themeKey = themeKey;
    }
    this.preview(settings);
  }
  preview(settings) {
    if (!this.catalog.sources.length) return;
    if (this.#renderedIcons === this.#iconKey && this.#renderedSelection === (settings.iconPack || 'default')) return;
    const available = IconLibrary.configure(this.catalog, settings.iconPack || 'default');
    this.#renderedIcons = this.#iconKey;
    this.#renderedSelection = settings.iconPack || 'default';
    // Markup icons are replaced in place; components draw theirs again with the new pack.
    IconLibrary.repaint(document, this.app.view.owns);
    this.app.view.update();
    if (!available && this.#unavailable !== settings.iconPack) {
      this.#unavailable = settings.iconPack;
      this.app.notifier.notify("The selected icon pack is unavailable. Default icons are used until its repository is refreshed.", true);
    }
    if (available) this.#unavailable = '';
  }
  // Text of the result line, and a counter that empties the add form whenever the panel is drawn again.
  result = '';
  drawn = 0;
  iconChoices(draft) {
    const sources = AppearancePacks.sources(draft.packSources), packs = [];
    for (const source of this.catalog.sources.filter(source => source.kind === 'icons' && source.manifest && sources.some(reference => reference.kind === source.kind && reference.repository === source.repository))) {
      for (const pack of AppearancePacks.validate(source.manifest, 'icons').packs) packs.push({ id: `${source.repository}:${pack.id}`, name: `${pack.name} · ${source.repository}` });
    }
    return packs;
  }
  // Markup of the panel for code that still writes the page as text; never call it while React renders.
  panel() { return this.app.view.markup(createElement(AppearancePanel)); }
  // Called once the page is drawn, like a new panel: the result line starts empty.
  wire() { this.result = ''; this.#redraw(); }
  draw() { this.drawn++; this.wire(); }
  #redraw() { this.app.view.refresh('settings-packs'); }
  chooseIconPack = iconPack => {
    this.state.settingsDraft.iconPack = iconPack;
    this.#redraw();
    this.preview(this.state.settingsDraft);
    this.app.settings.refreshSettingsState();
  };
  addSource = event => this.app.notifier.action(async () => {
    event.preventDefault();
    const form = event.currentTarget;
    await this.#refresh(form.elements.kind.value, AppearancePacks.repository(form.elements.repository.value), true);
  })();
  refreshSource = event => this.app.notifier.action(async () => {
    const source = AppearancePacks.sources(this.state.settingsDraft.packSources)[Number(event.currentTarget.dataset.packRefresh)];
    await this.#refresh(source.kind, source.repository);
  })();
  removeSource = event => {
    const draft = this.state.settingsDraft, source = AppearancePacks.sources(draft.packSources)[Number(event.currentTarget.dataset.packRemove)];
    draft.packSources = draft.packSources.filter(entry => entry.kind !== source.kind || entry.repository !== source.repository);
    if (source.kind === 'icons' && draft.iconPack?.startsWith(`${source.repository}:`)) draft.iconPack = 'default';
    this.draw();
    this.preview(draft);
    this.app.settings.refreshSettingsState();
  };
  #report(text) { this.result = text; this.#redraw(); }
  async #refresh(kind, repository, add = false) {
    if (this.busy) throw new Error(this.t("Appearance packs are loading."));
    const draft = this.state.settingsDraft, panel = this.$('#appearance-panel');
    const sources = [...(draft.packSources || [])];
    if (add && !AppearancePacks.sources(sources).some(source => source.kind === kind && source.repository === repository)) sources.push({ kind, repository });
    AppearancePacks.sources(sources);
    this.busy = true;
    this.#report(this.t("Downloading appearance pack…"));
    try {
      const catalog = await this.workspaceApi.appearance('refresh', { kind, repository, sources });
      if (this.state.settingsDraft !== draft || !panel.isConnected) return;
      this.adopt(catalog, draft);
      draft.packSources = sources;
      AppearancePacks.mergeThemes(draft, catalog);
      this.app.themes.drawThemes();
      this.draw();
      this.#report(this.t("Appearance packs cached. Save settings to keep your selections."));
    } catch (error) {
      if (panel.isConnected) this.#report(this.t(error.message));
      throw error;
    } finally {
      this.busy = false;
      this.#redraw();
      this.app.settings.refreshSettingsState();
    }
  }
}