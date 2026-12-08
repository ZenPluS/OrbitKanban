// Task table: sortable headings, the filtered rows, selection and the footer with the bulk actions.
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Button } from '@fluentui/react-components';
import { IssueMatcher } from '../shared.js';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { classes } from '../kit/classes.js';
import { ColumnFilterButton } from '../columns/ColumnFilterButton.jsx';
import { pinnedCell } from '../columns/PinnedColumns.js';
import { TaskRow } from './TaskRow.jsx';

function SortIndicator({ sort }) {
  const app = useApp(), current = app.state.sort.find(entry => entry.key === sort);
  if (!current) return <span><Icon name="sort" /></span>;
  return <span><Icon name={current.direction === 'asc' ? 'arrow-up' : 'arrow-down'} />{app.state.sort.length > 1 ? app.state.sort.indexOf(current) + 1 : null}</span>;
}

// The highlight wash of marked rows is fixed to the window over the visible part of the table (styles.css). Container units
// would include the vertical scrollbar, so the width is measured; rewriting unchanged values would restyle every marked row.
const placeWash = scroll => {
  const values = { '--wash-left': `${scroll.getBoundingClientRect().left + scroll.clientLeft}px`, '--wash-view': `${scroll.clientWidth}px` };
  for (const [name, value] of Object.entries(values)) if (scroll.style.getPropertyValue(name) !== value) scroll.style.setProperty(name, value);
};

// view holds the columns of the last full redraw; the 'task-rows' region filters and sorts again, 'task-table' redraws selection and colors.
export function TaskTable({ view }) {
  const app = useApp(), { t, fill, ui } = useText(), { state } = app, scroll = useRef(null), table = useRef(null), body = useRef(null), all = useRef(null);
  const rowsVersion = useRegion('task-rows');
  useRegion('task-table');
  const order = useMemo(() => {
    const duplicates = app.taskFilter.duplicatesOf(), issues = IssueMatcher.indexIssues(state.data.issues);
    return { duplicates, issues, rowIds: app.taskList.sortedRows(app.taskFilter.filteredTasks(duplicates, issues)).map(row => row.id) };
  }, [rowsVersion, view]);
  // sortedRows ranks copies of the tasks; rows draw the stored objects so unchanged ones are not drawn again. The order stays put
  // while rows are colored, but each save replaces the stored tasks, so the rows are mapped again to the current objects.
  const list = useMemo(() => {
    const byId = new Map(state.data.tasks.map(task => [task.id, task]));
    return { ...order, tasks: order.rowIds.filter(id => byId.has(id)).map(id => byId.get(id)), ids: new Set(byId.keys()) };
  }, [order, state.data]);
  const { tasks } = list, selected = state.selectedTasks;
  for (const id of selected) if (!list.ids.has(id)) selected.delete(id);
  const shown = selected.size ? tasks.reduce((count, task) => count + selected.has(task.id), 0) : 0, outside = selected.size - shown;
  const active = app.presenter.highlightsOf().find(h => h.id === state.highlighter);
  useLayoutEffect(() => {
    all.current.checked = tasks.length > 0 && shown === tasks.length;
    all.current.indeterminate = shown > 0 && shown < tasks.length;
    for (const box of body.current.querySelectorAll('input[data-select-task]')) box.checked = selected.has(box.dataset.selectTask);
    app.pinnedColumns.measure(table.current, view.pins);
    placeWash(scroll.current);
    const ids = tasks.map(task => task.id);
    if (view.reorderable) app.sortable.sortable(body.current, 'tr[data-task-row]', (from, to) => app.taskRows.moveTask(ids, from, to), true);
    else body.current.onkeydown = body.current.onpointerdown = null;
  });
  useLayoutEffect(() => { app.attachments.refreshCounts(); }, [list]);
  // Folding the sidebar, resizing the window or a vertical scrollbar appearing resize the table and usually move it too;
  // when the list slides with the sidebar, the size changes first and Sidebar redraws the table once the slide ends.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => placeWash(scroll.current));
    observer.observe(scroll.current);
    return () => observer.disconnect();
  }, []);
  // While a highlighter is active, a click anywhere on a row colors it instead of opening links or the task.
  const paint = event => {
    const row = state.highlighter && event.target.closest('tr[data-task-row]');
    if (!row || event.target.closest('.select-cell, [data-task-tags], [data-choice-picker]')) return;
    event.preventDefault();
    event.stopPropagation();
    app.rowMarks.paintRow(row);
  };
  const select = event => {
    const box = event.target.closest('input[data-select-task]');
    if (box) app.taskRows.selectTaskRows(box, event.shiftKey);
  };
  return (
    <>
      <div ref={scroll} className="table-scroll">
        <table ref={table} className={classes('activity-table', view.marking && state.highlighter && 'painting', view.pins.length > 0 && 'has-pinned-columns')} style={view.marking ? { '--paint': active ? active.color : 'var(--muted)' } : undefined}>
          <thead>
            <tr>
              <th {...pinnedCell(view.pins, 0, 'select-col')}>
                <input type="checkbox" id="select-all" aria-label={t("Select all shown tasks")} title={t("Select all shown tasks")} ref={all} disabled={!tasks.length} onChange={event => app.taskRows.selectAll(tasks.map(task => task.id), event.target.checked)} />
              </th>
              {view.columns.map((id, index) => {
                const def = app.columns.columnDef(id), label = def.header || (def.field ? def.name : t(def.name));
                return (
                  <th key={id} data-column={id} title={def.header ? t(def.name) : undefined} {...pinnedCell(view.pins, index + 1)}>
                    <div className="column-heading">
                      {def.sort ? <button data-sort={def.sort} title={t("Click to sort; Shift+click for multi-column sorting")} onClick={event => app.taskList.sortBy(def.sort, event.shiftKey)}>{`${label} `}<SortIndicator sort={def.sort} /></button> : <span>{label}</span>}
                      <ColumnFilterButton id={id} kind="tasks" />
                    </div>
                  </th>
                );
              })}
              <th><span className="sr-only">{t("Actions")}</span></th>
            </tr>
          </thead>
          <tbody id="task-rows" ref={body} onClickCapture={paint} onClick={select}>
            {tasks.length ? tasks.map(task => (
              <TaskRow key={task.id} task={task} view={view} issues={list.issues} duplicates={list.duplicates.tasks.get(task.id)} selected={selected.has(task.id)} pending={app.rowMarks.pendingMarks.get(task.id)} attachments={app.attachments.count(task.id)} />
            )) : <tr><td colSpan={view.columns.length + 2} className="empty">{t("No tasks found. Create a new task or change the filters.")}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className={classes('table-footer', selected.size > 0 && 'has-selection')}>
        <span id="row-count">{ui`${tasks.length} tasks shown · ${state.data.tasks.length} total`}</span>
        <span id="footer-hint" hidden={selected.size > 0}>{t("Shift + click a column for multi-column sorting")}</span>
        <div className="bulk-bar" id="bulk-bar" role="toolbar" aria-label={t("Actions on the selected tasks")} hidden={!selected.size}>
          <strong id="bulk-count">{selected.size ? fill("{0} selected", selected.size) + (outside ? ` · ${fill("{0} not visible with the current filters", outside)}` : '') : ''}</strong>
          <Button size="small" appearance="primary" id="bulk-edit" icon={<Icon name="edit" />} onClick={() => app.bulkEdit.bulkDialog([...state.selectedTasks])}>{t("Bulk edit…")}</Button>
          <Button size="small" id="bulk-excel" icon={<Icon name="excel" />} onClick={() => app.excel.excelDialog({ scope: 'selected' })}>{t("Export to Excel")}</Button>
          <Button size="small" appearance="subtle" id="bulk-clear" onClick={() => app.taskRows.clearSelection()}>{t("Deselect")}</Button>
        </div>
      </div>
    </>
  );
}
