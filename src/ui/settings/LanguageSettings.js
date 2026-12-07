// Interface language and portable repository settings: LanguagesPanel draws the selector, languages and repositories kept here.
import { Component } from '../core/Component.js';
import { Translator } from '../shared.js';

export class LanguageSettings extends Component {
  #busy = false;
  #selection = null;
  constructor(app) {
    super(app);
    this.drawLanguages = this.drawLanguages.bind(this);
  }
  languageOptions(selected) {
    const options = Translator.languages().map(language => `<option value="${this.esc(language.code)}" ${language.code === selected ? 'selected' : ''}>${this.esc(language.name)}</option>`);
    if (selected && !Translator.has(selected)) options.unshift(`<option value="${this.esc(selected)}" selected>${this.esc(this.app.transfer.fillText("{0} (not installed)", selected))}</option>`);
    return options.join('');
  }
  async loadLanguages(operation = 'info', payload) {
    const info = await this.workspaceApi.languages(operation, payload);
    // Validate the entire response before replacing a working registry.
    const packs = info.packs.map(pack => Translator.validatePack(pack));
    Translator.reset();
    for (const pack of packs) Translator.register(pack, { replace: true });
    this.state.languageInfo = { revision: info.revision || '', repositories: info.repositories, languages: info.languages, errors: info.errors };
    return this.state.languageInfo;
  }
  get busy() { return this.#busy; }
  // Languages offered by the selectors of the settings draft: both start from the saved language, then after a
  // repository operation the interface language selector offers the new languages and keeps the choice made so far.
  selection() {
    const draft = this.state.settingsDraft;
    if (this.#selection?.draft !== draft) {
      const initial = this.#options(this.state.data.settings.language);
      this.#selection = { draft, initial, options: initial, version: 0, chosen: initial.selected };
    }
    return this.#selection;
  }
  #options = selected => ({ languages: Translator.languages(), selected, missing: Boolean(selected) && !Translator.has(selected) });
  async #operation(operation, repository) {
    if (this.#busy) throw new Error(this.t("Language repositories are loading."));
    const draft = this.state.settingsDraft, panel = this.$('#languages-details'), input = this.$('#language-repository');
    this.#busy = true;
    if (input) input.value = '';
    this.drawLanguages();
    try {
      await this.loadLanguages(operation, { repository });
      if (this.state.settingsDraft !== draft || !panel.isConnected) return;
      const selected = this.$('#language').value;
      if (!this.app.settings.settingsChanged()) this.app.shell.render();
      else {
        const selection = this.selection();
        Object.assign(selection, { options: this.#options(selected), version: selection.version + 1, chosen: selected });
        this.drawLanguages();
      }
      this.app.notifier.notify("Language repositories updated.");
    } catch (error) {
      // Reload status as well: the store retains the last valid cache after a failed refresh.
      await this.loadLanguages();
      throw error;
    } finally { this.#busy = false; this.drawLanguages(); }
  }
  // Follows the interface language selector, whose value tells whether the missing-language notice shows.
  drawLanguages() {
    const select = this.$('#language');
    if (!this.state.settingsDraft || !select) return;
    this.selection().chosen = select.value;
    this.app.view.refresh('settings-languages');
  }
  chooseLanguage = () => { this.drawLanguages(); this.app.settings.refreshSettingsState(); };
  openTemplate = this.app.notifier.action(() => this.workspaceApi.openLink('https://github.com/ZenPluS/orbit_languages'));
  addRepository = this.app.notifier.action(() => this.#operation('add', this.$('#language-repository').value));
  reload = this.app.notifier.action(() => this.#operation('info'));
  refreshRepository = this.app.notifier.action(repository => this.#operation('refresh', repository));
  removeRepository = this.app.notifier.action(repository => this.#operation('remove', repository));
}
