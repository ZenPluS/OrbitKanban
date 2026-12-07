// Highlight colors of the task in the task form, chosen from the labels menu and kept in hidden inputs.
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { Pill } from '../kit/Pill.jsx';
import { boxProps, controlProps } from '../controls/FieldProps.js';
import { FieldError } from '../controls/FieldError.jsx';
import { RequiredText } from '../controls/RequiredText.jsx';

export function HighlightPicker({ task, box, onEdit }) {
  const app = useApp(), { t } = useText(), [values, setValues] = useState(() => app.rowMarks.currentMarks(task));
  const marks = app.presenter.highlightsOf(), chosen = marks.filter(mark => values.includes(mark.id));
  const open = event => app.tagMenu.openTagMenu(event.currentTarget, {
    form: event.currentTarget.form, field: { id: 'highlight', name: t("Highlight"), options: marks }, values,
    apply: async (_added, _removed, next) => {
      flushSync(() => setValues(next));
      onEdit('highlight');
    }
  });
  return (
    <div {...boxProps(box, 'field')}>
      <span className="field-label"><RequiredText box={box}>{t("Highlight")}</RequiredText></span>
      <div className="highlight-picker">
        <button type="button" className="task-tags-button" data-choice-picker="task-highlight" data-choice-field="highlight" data-own-picker="" aria-haspopup="dialog" aria-expanded="false" aria-label={t("Highlight")} {...controlProps(box)} onClick={open}>
          <span className="tag-chips">{chosen.length ? chosen.map(mark => <Pill key={mark.id} name={mark.name} color={mark.color} extra="tag-pill" />) : <span className="muted">{t("No highlight")}</span>}</span>
          <Icon name="chevron-down" />
        </button>
        {values.map(id => <input key={id} type="hidden" name="highlightId" value={id} />)}
      </div>
      <FieldError box={box} />
    </div>
  );
}
