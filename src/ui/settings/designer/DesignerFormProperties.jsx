// Properties of the form in the designer: window width and height, layout column presets and column widths.
import { useLayoutEffect, useRef } from 'react';
import { Checkbox } from '@fluentui/react-components';
import { useApp, useText } from '../../view/AppContext.js';
import { TaskLayout } from '../../shared.js';
import { FieldBox } from '../../kit/FieldBox.jsx';
import { TextInput } from '../../kit/TextInput.jsx';

export function DesignerFormProperties({ session }) {
  const app = useApp(), { t, fill } = useText(), designer = app.formDesigner, layout = session.layout, limits = TaskLayout.TASK_LAYOUT;
  const current = layout.columns.map(column => column.width).join('-'), height = useRef(null);
  // Leaving a size input (change event) shows the size in use again; typing applies valid sizes at once.
  const commit = input => { if (input) input.onchange = designer.commitSize; };
  // With an automatic height the input starts from the height of the form as drawn now.
  useLayoutEffect(() => { if (!layout.height) height.current.defaultValue = String(Math.max(limits.height.min, designer.autoHeight())); }, []);
  return (
    <>
      <div className="designer-props-head"><span className="eyebrow">{t("Form properties")}</span><h3>{t("Task window")}</h3><span className="muted">{t("Drag the edges of the window or enter its size.")}</span></div>
      <FieldBox label={t("Width (px)")} controlId="designer-width">
        <TextInput type="number" id="designer-width" min={limits.width.min} max={limits.width.max} step="10" defaultValue={String(layout.width)} ref={commit} onChange={event => designer.typeWidth(event.target.value)} />
      </FieldBox>
      <Checkbox className="designer-check" id="designer-auto-height" defaultChecked={!layout.height} label={t("Automatic height (fits the content)")} onChange={event => designer.setAutoHeight(event.currentTarget.checked)} />
      <FieldBox label={t("Height (px)")} controlId="designer-height">
        <TextInput type="number" id="designer-height" min={limits.height.min} max={limits.height.max} step="10" defaultValue={layout.height ? String(layout.height) : undefined} disabled={!layout.height}
          ref={input => { height.current = input; commit(input); }} onChange={event => designer.typeHeight(event.target.value)} />
      </FieldBox>
      <fieldset className="designer-presets"><legend>{t("Layout columns")}</legend>
        {designer.LAYOUT_PRESETS.map(widths => (
          <button type="button" className="designer-preset" data-preset={widths.join('-')} aria-pressed={String(widths.join('-') === current)} title={widths.join(' : ')} key={widths.join('-')}
            aria-label={fill(widths.length === 1 ? "1 column" : "{0} columns", widths.length) + ' ' + widths.join(' : ')} onClick={() => designer.applyPreset(widths)}>
            {widths.map((width, index) => <i style={{ flex: width }} key={index} />)}
          </button>
        ))}
      </fieldset>
      <div className="designer-column-widths">
        {layout.columns.map((column, index) => (
          <FieldBox label={fill("Column {0}", index + 1)} key={index}>
            <TextInput type="number" data-column-width={index} min={limits.columnWidth.min} max={limits.columnWidth.max} step="1" defaultValue={String(column.width)} ref={commit} onChange={event => designer.typeColumnWidth(index, event.target.value)} />
          </FieldBox>
        ))}
      </div>
      <p className="muted designer-note">{t("Column widths are proportional. On narrow windows the columns are stacked.")}</p>
    </>
  );
}