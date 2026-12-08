// Font and text size panel: interface font, presets and one slider per part of the app with a live sample.
import { useMemo } from 'react';
import { Button, Select, Slider, ToggleButton } from '@fluentui/react-components';
import { Typography } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { AreaScope } from '../kit/AreaScope.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { FieldBox } from '../kit/FieldBox.jsx';
import { PageHeading } from '../kit/PageHeading.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { TaskCard } from '../milestones/TaskCard.jsx';

function FontSample({ id, sample }) {
  const app = useApp(), { t } = useText(), { task, color, status, group } = sample;
  if (id === 'base') return (
    <div className="sample-stack">
      <div className="stat"><span>{t("Visible tasks ")}<span className="stat-icon"><Icon name="tasks" /></span></span><strong>{sample.visibleTasks}<small>{t("in your workspace")}</small></strong></div>
      <div className="sample-actions"><BarButton appearance="primary" icon={<Icon name="plus" />}>{t("New task")}</BarButton><BarButton>{t("Save settings")}</BarButton></div>
    </div>
  );
  if (id === 'sidebar') return sample.navigation.map((section, index) => (
    <div key={section.id} className={index ? 'nav-button ' : 'nav-button active'}><span className="nav-icon"><Icon name={app.sections.iconName(section.type)} /></span><span>{section.name}</span>{section.type === 'tasks' && <span className="nav-count">{section.count}</span>}</div>
  ));
  if (id === 'headings') return <PageHeading title={sample.heading} subtitle="All tasks, one direction. Plan your work and focus on upcoming releases." />;
  if (id === 'tables') return (
    <table><thead><tr><th>{t("Portal code")}</th><th>{t("Description")}</th><th>{t("Release date")}</th></tr></thead><tbody><tr>
      <td><span className="code-link">{task.code}</span></td>
      <td><span className="description-cell">{app.richText.plain(task.description) || t("No description")}</span></td>
      <td><span className="date-pill" style={{ '--date': color }}><Icon name="calendar" />{app.presenter.formatDate(task.releaseDate)}</span></td>
    </tr></tbody></table>
  );
  if (id === 'milestones') return (
    <div style={{ '--milestone': color }}>
      <div className="timeline-label">{t("MILESTONE ")}01</div>
      <div className="timeline-line"><span><Icon name="diamond" /></span></div>
      <div className="milestone-heading"><h2>{app.presenter.formatDate(task.releaseDate)}</h2><span>{`${group.length}${t(" tasks · ")}${app.presenter.effort(group.reduce((sum, item) => sum + item.effortHours, 0))}`}</span></div>
      <div className="milestone-cards"><TaskCard task={task} /></div>
    </div>
  );
  if (id === 'kanban') return (
    <div className="kanban-column" style={{ '--column': status.color }}>
      <div className="kanban-heading"><span><i />{status.name}</span><b>{sample.statusCount}</b></div>
      <div className="kanban-cards"><TaskCard task={task} readOnly /></div>
    </div>
  );
  return (
    <AreaScope area="dialogs">
      <div className="sample-dialog">
        <DialogHeading eyebrow={t("TASK")} title={t("Edit task")} close={false}><Button type="button" appearance="subtle" className="modal-close" aria-label={t("Close")} icon={<Icon name="close" />} /></DialogHeading>
        <FieldBox label={t("Portal code")}><TextInput value={task.code} readOnly /></FieldBox>
        <div className="modal-actions"><span className="spacer" /><Button type="button">{t("Cancel")}</Button><Button type="button" appearance="primary">{t("Save task")}</Button></div>
      </div>
    </AreaScope>
  );
}

// The sliders follow the input event, which React also delivers when the value was set from code.
const keepInput = () => {};

function FontSizeCard({ part, sizes, sample }) {
  const { state, fontSettings } = useApp(), { t } = useText(), { id, min, max } = part;
  const [name, description] = fontSettings.fontSizeLabels[id], value = sizes[id] ?? 100, reset = t("Reset to 100%");
  const changed = value !== (state.data.settings.fontSizes?.[id] ?? 100);
  return (
    <div className={changed ? 'font-size-card changed' : 'font-size-card'} data-font-card={id}>
      <div className="font-size-title"><label htmlFor={`font-size-${id}`}>{t(name)}</label><small id={`font-size-${id}-hint`}>{t(description)}</small></div>
      <div className="font-size-control">
        <span className="font-size-limit" aria-hidden="true">{min}%</span>
        <Slider className="font-size-slider" id={`font-size-${id}`} data-font-size={id} min={min} max={max} step={Typography.FONT_SIZE_STEP} value={value} aria-describedby={`font-size-${id}-hint`} aria-valuetext={`${value}%`} onInput={event => fontSettings.setFontSize(id, event.currentTarget.value)} onChange={keepInput} />
        <span className="font-size-limit" aria-hidden="true">{max}%</span>
        <output className="font-size-value" id={`font-size-${id}-value`} htmlFor={`font-size-${id}`}>{value}%</output>
        <Button type="button" appearance="subtle" className="font-size-reset" data-font-reset={id} title={reset} aria-label={`${reset}: ${t(name)}`} disabled={value === 100} icon={<Icon name="reset" />} onClick={() => fontSettings.setFontSize(id, 100)} />
      </div>
      <div className="font-sample" data-part={id} inert aria-hidden="true"><FontSample id={id} sample={sample} /></div>
    </div>
  );
}

export function FontSizePanel() {
  const app = useApp(), { state, fontSettings } = app, { t } = useText();
  useRegion('settings-fonts');
  // The samples show the workspace as each new draft opens, like the page the markup rebuilt; moving a slider only resizes them.
  const sample = useMemo(() => fontSettings.sampleData(), [state.settingsDraft]);
  const sizes = state.settingsDraft.fontSizes || Typography.defaultFontSizes(), family = state.settingsDraft.fontFamily ?? Typography.DEFAULT_FONT_FAMILY;
  return (
    <section className="panel settings-section full" id="font-size-panel">
      <FieldBox className="font-family-field" label={t("Interface font")} controlId="font-family" hint={t("Instant preview; save to keep your choice. Bundled fonts work offline on every PC. System fonts, such as Aptos, must be installed locally; an alternative is used when unavailable.")}>
        <Select id="font-family" value={family} onChange={event => fontSettings.setFontFamily(event.target.value)}>
          {[true, false].map(bundled => (
            <optgroup key={String(bundled)} label={t(bundled ? "Bundled with the portable app (offline)" : "System fonts (if installed)")}>
              {Typography.FONT_FAMILIES.filter(font => Boolean(font.bundled) === bundled).map(font => <option key={font.id} value={font.id}>{font.name}</option>)}
            </optgroup>
          ))}
        </Select>
      </FieldBox>
      <div className="font-size-heading">
        <div><h2>{t("Text size")}</h2><p className="section-description">{t("Adjust the text of each part of the app: the preview applies instantly across the whole interface, save to keep it. Minimums and maximums keep everything readable and tidy.")}</p></div>
        <div className="font-presets" role="group" aria-label={t("Presets")}>{fontSettings.fontPresets.map(([value, name]) => (
          <ToggleButton key={value} type="button" className="font-preset" data-font-preset={value} checked={Typography.FONT_SIZE_PARTS.every(({ id }) => (sizes[id] ?? 100) === Typography.clampFontSize(id, value))} onClick={() => fontSettings.applyFontPreset(value)}>{t(name)} <small>{value}%</small></ToggleButton>
        ))}</div>
      </div>
      <div className="font-size-grid">
        {Typography.FONT_SIZE_PARTS.map(part => <FontSizeCard key={part.id} part={part} sizes={sizes} sample={sample} />)}
        <div className="font-size-card font-size-notes"><h3>{t("Good to know")}</h3><ul>
          <li>{t("100% is the recommended size; presets adjust every part at once.")}</li>
          <li>{t("Each part has a minimum and a maximum, in 5% steps: the interface always stays usable.")}</li>
          <li>{t("Sizes apply only to this organization and are included in the settings export.")}</li>
        </ul></div>
      </div>
    </section>
  );
}
