// Issues view: associations between portal codes, incidents and problems, with search, duplicates and column filters.
import { useLayoutEffect, useRef } from 'react';
import { Checkbox } from '@fluentui/react-components';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from '../kit/BarButton.jsx';
import { classes } from '../kit/classes.js';
import { CsvButton } from '../kit/CsvButton.jsx';
import { ExcelButton } from '../kit/ExcelButton.jsx';
import { PageHeading } from '../kit/PageHeading.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { ColumnFilterBar } from '../columns/ColumnFilterBar.jsx';
import { ColumnFilterButton } from '../columns/ColumnFilterButton.jsx';
import { pinnedCell } from '../columns/PinnedColumns.js';
import { IssueRows } from './IssueRows.jsx';

export function IssuesPage() {
  const app = useApp(), { t } = useText(), { state } = app;
  // Searches and the duplicates filter redraw this view with the 'issue-rows' region instead of the whole interface.
  useRegion('issue-rows');
  const search = useRef(null), table = useRef(null);
  const duplicates = app.taskFilter.duplicatesOf(), duplicateCount = duplicates.issues.size, identicalCount = new Set(duplicates.identical).size;
  if (state.issueDuplicatesOnly && !duplicateCount) state.issueDuplicatesOnly = false;
  const counts = app.taskDialog.linkedCounts(), columns = app.columns.shownIssueColumns(), pins = app.pinnedColumns.pinnedIndexes('issues', columns);
  const issues = app.issues.filteredIssues(state.issueSearch, duplicates, counts);
  // The search keeps what the user typed; a redraw only brings it back to the state when it changed elsewhere.
  useLayoutEffect(() => {
    if (search.current.value !== state.issueSearch) search.current.value = state.issueSearch;
    app.pinnedColumns.measure(table.current, pins);
  });
  return (
    <>
      <PageHeading title={app.sections.title('issues')} subtitle="Connect work to its origin. Multiple incidents can share the same problem.">
        <CsvButton kind="issues" />
        <ExcelButton />
        <BarButton appearance="primary" id="new-issue" icon={<Icon name="plus" />} onClick={() => app.issues.issueDialog()}>{t("New association")}</BarButton>
      </PageHeading>
      <div className="info-banner"><Icon name="link" />{t("Incidents and problems are automatically linked to tasks with the same portal code, regardless of letter case.")}</div>
      <section className="panel">
        <div className="table-toolbar">
          <strong id="issue-count">{`${issues.length} / ${state.data.issues.length} ${t("associations")}`}</strong>
          <div className="filters">
            <TextInput id="issue-search" className="issue-search" defaultValue={state.issueSearch} placeholder={t("Search code, incident or problem…")} aria-label={t("Search associations")} ref={search} contentBefore={<Icon name="search" />} onInput={event => app.issues.searchIssues(event.target.value)} />
            <label className={classes('toggle-label duplicate-toggle', duplicateCount > 0 && 'has-duplicates')} title={t("Show only associations whose incident appears in more than one row")}>
              <Checkbox id="issue-duplicates-only" checked={state.issueDuplicatesOnly} disabled={!duplicateCount} onChange={event => app.issues.showDuplicatesOnly(event.target.checked)} />{t(" Duplicates ")}<span className="tiny-count">{duplicateCount}</span>
            </label>
            <BarButton appearance="subtle" id="issue-columns-button" aria-haspopup="dialog" icon={<Icon name="columns" />} onClick={() => app.columnEditor.columnsDialog('issues')}>{t("Columns")}</BarButton>
            {identicalCount > 0 && (
              <BarButton appearance="subtle" id="remove-identical" title={t("Delete associations with the same portal code, incident and problem as another one, keeping the first")} onClick={() => app.issues.removeIdentical()}>
                {t("Remove identical ")}<span className="tiny-count">{identicalCount}</span>
              </BarButton>
            )}
          </div>
        </div>
        <ColumnFilterBar kind="issues" />
        <div className="table-scroll">
          <table ref={table} className={pins.length ? 'has-pinned-columns' : undefined}>
            <thead>
              <tr>
                {columns.map((id, index) => {
                  const def = app.columns.columnDef(id, 'issues');
                  return (
                    <th key={id} data-column={id} {...pinnedCell(pins, index)}>
                      <div className="column-heading"><span>{def.field ? def.name : t(def.name)}</span><ColumnFilterButton id={id} kind="issues" /></div>
                    </th>
                  );
                })}
                <th>{t("Actions")}</th>
              </tr>
            </thead>
            <IssueRows issues={issues} columns={columns} pins={pins} duplicates={duplicates} counts={counts} />
          </table>
        </div>
      </section>
    </>
  );
}
