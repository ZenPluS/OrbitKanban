// Appearance repositories panel: icon pack choice, repository references and the form that adds one.
import { AppearancePacks } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';

function PackSource({ source, index, busy }) {
  const { packs } = useApp(), { t } = useText();
  const cached = packs.catalog.sources.find(entry => entry.kind === source.kind && entry.repository === source.repository);
  const official = AppearancePacks.OFFICIAL.some(entry => entry.kind === source.kind && entry.repository === source.repository);
  const status = cached?.error ? t(cached.error) : cached?.updatedAt ? `${t("Cached")}: ${cached.updatedAt}` : cached?.manifest ? t("Bundled offline copy") : t("Not cached");
  return (
    <div className="appearance-source">
      <div><strong>{source.repository}</strong><small>{`${t(source.kind === 'icons' ? "Icons" : "Themes")} · ${status}`}</small></div>
      <button type="button" className="button small" data-pack-refresh={index} disabled={busy} onClick={packs.refreshSource}>{t("Refresh")}</button>
      {!official && <button type="button" className="button small" data-pack-remove={index} disabled={busy} onClick={packs.removeSource}>{t("Remove reference")}</button>}
    </div>
  );
}

export function AppearancePanel() {
  const { state, packs } = useApp(), { t } = useText();
  useRegion('settings-packs');
  const draft = state.settingsDraft, sources = AppearancePacks.sources(draft.packSources), { busy } = packs, choices = packs.iconChoices(draft);
  const selected = draft.iconPack || 'default';
  return (
    <section className="panel settings-section full" id="appearance-panel">
      <h2>{t("Appearance repositories")}</h2>
      <p className="section-description">{t("Public GitHub repositories provide declarative icon and theme packs. Cached packs work offline and travel with the data folder. Refresh explicitly to download updates.")}</p>
      <label className="field">{t("Icon pack")}<select id="appearance-icon" value={selected} disabled={busy} onChange={event => packs.chooseIconPack(event.target.value)}>
        <option value="default">{t("Default Orbit icons")}</option>
        {choices.map(pack => <option key={pack.id} value={pack.id}>{pack.name}</option>)}
        {selected !== 'default' && !choices.some(pack => pack.id === selected) && <option value={selected}>{`${selected} (${t("Not cached")})`}</option>}
      </select></label>
      <button type="button" className="button small" id="appearance-reset" disabled={busy} onClick={() => packs.chooseIconPack('default')}>{t("Restore default icons")}</button>
      <div className="appearance-sources">{sources.map((source, index) => <PackSource key={`${source.kind}:${source.repository}`} source={source} index={index} busy={busy} />)}</div>
      {/* Drawn again empty once a repository is added, like the panel the markup rebuilt. */}
      <form id="appearance-add" className="appearance-add" key={packs.drawn} onSubmit={packs.addSource}>
        <label className="field">{t("Package type")}<select name="kind" disabled={busy}><option value="icons">{t("Icons")}</option><option value="themes">{t("Themes")}</option></select></label>
        <label className="field">{t("Public GitHub repository")}<input name="repository" required maxLength="200" placeholder={t("owner/repository")} autoComplete="off" disabled={busy} /></label>
        <button className="button" type="submit" disabled={busy}>{t("Add repository")}</button>
      </form>
      <p className="muted">{t("Missing icons fall back to Orbit. Removing a reference keeps saved themes. Refresh preserves palettes you edited; use the theme reset button to restore a repository preset.")}</p>
      <output id="appearance-result" role="status" aria-live="polite">{packs.result}</output>
    </section>
  );
}
