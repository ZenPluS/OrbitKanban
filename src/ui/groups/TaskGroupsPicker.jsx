// Groups of the task, chosen in the heading of the task editor outside the designed layout and saved by groupEditor.applyTaskGroups.
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { TaskGroups } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { Pill } from '../kit/Pill.jsx';

export function TaskGroupsPicker({ taskId }) {
  const app = useApp(), { t } = useText(), groups = app.state.data.groups || [];
  const [values, setValues] = useState(() => TaskGroups.groupsOf(groups, taskId).map(group => group.id));
  if (!groups.length) return null;
  const chosen = groups.filter(group => values.includes(group.id));
  const open = event => app.tagMenu.openTagMenu(event.currentTarget, {
    field: { name: t("Groups") }, values, form: event.currentTarget.form, searchLabel: t("Search groups…"), emptyLabel: t("No groups available."),
    options: groups.map(group => ({ id: group.id, html: app.presenter.pill(group.name, group.color, 'tag-pill'), search: group.name.toLocaleLowerCase() })),
    apply: async (_added, _removed, next) => flushSync(() => setValues(next))
  });
  return (
    <div className="task-groups-picker" data-task-groups-picker="">
      <span className="field-label"><Icon name="groups" />{t("Groups")}</span>
      <div className="task-groups-control">
        <button type="button" className="task-tags-button" data-choice-picker="task-groups" data-own-picker="" aria-haspopup="dialog" aria-expanded="false" aria-label={t("Groups")} onClick={open}>
          <span className="tag-chips">{chosen.length ? chosen.map(group => <Pill key={group.id} name={group.name} color={group.color} extra="tag-pill" />) : <span className="muted">+ {t("Add to a group")}</span>}</span>
          <Icon name="chevron-down" />
        </button>
        {values.map(id => <input key={id} type="hidden" name="groupIds" value={id} />)}
      </div>
    </div>
  );
}
