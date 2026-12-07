// Settings sections grouped in the side menu, with the arrow keys moving between them and a dot on the unsaved ones.
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';

const MOVES = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export function SettingsNav() {
  const app = useApp(), { state, settings } = app, { t } = useText();
  useRegion('settings');
  const tabs = settings.allSettingsTabs(), groups = [...new Set(tabs.map(tab => tab.group))];
  const selected = tabs.find(tab => tab.id === state.settingsTab) || settings.settingsTabs[0], dirty = state.settingsDirty?.tabs || [];
  const move = event => {
    const buttons = [...event.currentTarget.querySelectorAll('.settings-tab')], index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : event.key in MOVES ? index + MOVES[event.key] : undefined;
    if (next === undefined) return;
    event.preventDefault();
    const target = buttons[(next + buttons.length) % buttons.length];
    target.focus();
    settings.showSettingsTab(target.dataset.settingsTab);
  };
  return (
    <nav className="settings-nav" aria-label={t("Settings sections")} onKeyDown={move}>
      {groups.map((group, index) => (
        <div className="settings-nav-group" role="group" aria-labelledby={`settings-group-${index}`} key={group}>
          <span className="settings-nav-label" id={`settings-group-${index}`}>{t(group)}</span>
          {tabs.filter(tab => tab.group === group).map(tab => (
            <button type="button" className={classes('settings-tab', tab.id === selected.id && 'active')} id={`settings-tab-${tab.id}`} data-settings-tab={tab.id} aria-controls={tab.panel} aria-current={tab.id === selected.id ? 'true' : undefined} key={tab.id}>
              <span className="settings-tab-icon" aria-hidden="true"><Icon name={tab.icon} family={tab.family} /></span>
              <span className="settings-tab-text">{tab.custom ? tab.label : t(tab.label)}</span>
              <span className="settings-tab-dot" role="img" aria-label={t("Unsaved changes")} title={t("Unsaved changes")} hidden={!dirty.includes(tab.id)} />
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}
