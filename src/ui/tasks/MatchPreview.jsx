// Issues linked to the task by the portal code being typed, and the tasks that would share them.
import { IssueMatcher } from '../shared.js';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { boxProps } from '../controls/FieldProps.js';
import { useFormCode } from '../controls/FormCode.js';

export function MatchPreview({ task, box }) {
  const app = useApp(), { t } = useText(), code = useFormCode() ?? '', { tasks, issues } = app.state.data;
  const linked = id => app.hasColumn(id) && app.hasColumn(id, 'issues'), links = IssueMatcher.matchIssues({ code }, issues);
  const groups = IssueMatcher.findDuplicates([...tasks.filter(item => item.id !== task.id), { ...task, code }], issues).tasks.get(task.id) || [];
  return (
    <div {...boxProps(box, classes('auto-match full', groups.length > 0 && 'has-duplicates'))} id="match-preview">
      <span><Icon name="link" />{t("Automatic link by portal code")}</span>
      <div>
        {linked('incident') && <>Incident: <strong>{links.incidents.join(', ') || '—'}</strong></>}
        {' '}
        {linked('problem') && <>Problem: <strong>{links.problems.join(', ') || '—'}</strong></>}
      </div>
      {groups.length > 0 && <p className="duplicate-warning"><strong><Icon name="copy" />{t("Possible duplicate")}</strong>{app.taskFilter.taskDuplicateLines(task.id, groups).map((line, index) => <span key={index}>{line}</span>)}</p>}
    </div>
  );
}
