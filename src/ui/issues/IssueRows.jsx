// Rows of the issues table: one cell per shown column, the duplicate signals and the edit button.
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { Pill } from '../kit/Pill.jsx';
import { CustomCell } from '../columns/CustomCell.jsx';
import { pinnedCell } from '../columns/PinnedColumns.js';

export function IssueRows({ issues, columns, pins, duplicates, counts }) {
  const app = useApp(), { t, ui } = useText(), identical = new Set(duplicates.identical);
  const edit = issue => () => app.issues.issueDialog(app.state.data.issues.find(item => item.id === issue.id));
  const cellOf = (issue, id, index) => {
    const cell = pinnedCell(pins, index), props = { className: cell.className, style: cell.style };
    if (id === 'code') return <td key={id} {...props}><button className="code-link" data-issue={issue.id} onClick={edit(issue)}>{issue.code}</button></td>;
    if (id === 'incident') {
      const group = duplicates.issues.get(issue.id);
      if (!group) return <td key={id} {...props}>{issue.incident || '—'}</td>;
      return (
        <td key={id} {...props}>
          <button type="button" className="dup-ref" data-dup-issue={group.incident} title={`${app.taskFilter.issueDuplicateLine(issue.id, group)}\n${t("Click to see only the associations involved.")}`} onClick={() => app.issues.showIssueDuplicates(group.incident)}><Icon name="copy" />{issue.incident}</button>
          {identical.has(issue.id) && <span className="dup-note" title={t("Same portal code, incident and problem as another association.")}>{t("identical")}</span>}
        </td>
      );
    }
    if (id === 'problem') return <td key={id} {...props}><Pill name={issue.problem || '—'} color="#9d8de8" /></td>;
    if (id === 'linked') {
      const count = counts.get(issue.code.trim().toUpperCase()) || 0;
      return <td key={id} {...props}><span className={count ? 'linked' : 'muted'}>{count ? <><Icon name="link" />{ui`${count} linked tasks`}</> : t("Waiting for a task")}</span></td>;
    }
    return <CustomCell key={id} record={issue} field={app.columns.columnDef(id, 'issues').field} kind="issues" cell={cell} />;
  };
  return (
    <tbody id="issue-rows">
      {issues.length ? issues.map(issue => (
        <tr key={issue.id} data-issue-row={issue.id} className={duplicates.issues.has(issue.id) ? 'duplicate-row' : ''} title={t("Double-click the row to edit.")}>
          {columns.map((id, index) => cellOf(issue, id, index))}
          <td><Button size="small" data-issue={issue.id} onClick={edit(issue)}>{t("Edit")}</Button></td>
        </tr>
      )) : <tr><td colSpan={columns.length + 1} className="empty">{t("No associations. Add a portal code with an incident and/or problem.")}</td></tr>}
    </tbody>
  );
}
