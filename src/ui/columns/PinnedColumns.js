// Sticky column offsets follow the actual table widths, including font and viewport changes.
import { Component } from '../core/Component.js';
import { classes } from '../kit/classes.js';

// Class and offset of a table cell: pinned cells stay at the left edge, after the earlier pinned cells.
export const pinnedCell = (pins, index, className = '') => pins.includes(index)
  ? { className: classes(className, 'pinned-column'), style: { left: `var(--pinned-left-${index})` } }
  : { className: className || undefined };

export class PinnedColumns extends Component {
  #observer;
  disconnect() {
    this.#observer?.disconnect();
    this.#observer = null;
  }
  apply(kind = 'tasks') {
    this.disconnect();
    const table = this.$(kind === 'tasks' ? '.activity-table' : '#issue-rows')?.closest('table');
    if (!table) return;
    const columns = this.configuredColumns(kind);
    const pinned = new Set(columns.filter(column => column.visible && column.pinned).map(column => column.id));
    const headers = [...table.tHead.rows[0].cells];
    const indexes = headers.flatMap((header, index) => pinned.has(header.dataset.column) || (pinned.size && header.classList.contains('select-col')) ? [index] : []);
    if (!indexes.length && !table.classList.contains('has-pinned-columns')) return;
    table.classList.toggle('has-pinned-columns', indexes.length > 0);
    for (const row of table.rows) {
      for (const cell of row.cells) {
        const index = cell.cellIndex, sticky = cell.colSpan === 1 && indexes.includes(index);
        cell.classList.toggle('pinned-column', sticky);
        if (sticky) cell.style.left = `var(--pinned-left-${index})`; else cell.style.removeProperty('left');
      }
    }
    if (!indexes.length) return;
    const measure = () => {
      let left = 0;
      for (const index of indexes) {
        table.style.setProperty(`--pinned-left-${index}`, `${left}px`);
        left += headers[index].getBoundingClientRect().width;
      }
    };
    measure();
    this.#observer = new ResizeObserver(measure);
    headers.forEach(header => this.#observer.observe(header));
  }
  // Cell indexes of the pinned columns among the shown ones; the task table also pins its selection column before them.
  pinnedIndexes(kind, columns) {
    const pinned = new Set(this.configuredColumns(kind).filter(column => column.visible && column.pinned).map(column => column.id));
    const offset = kind === 'tasks' ? 1 : 0;
    const indexes = columns.flatMap((id, index) => pinned.has(id) ? [index + offset] : []);
    return offset && pinned.size ? [0, ...indexes] : indexes;
  }
  // Called after every redraw of the table, like the markup version did after writing the rows.
  measure(table, indexes) {
    this.disconnect();
    for (const name of [...table.style]) if (name.startsWith('--pinned-left-') && !indexes.includes(Number(name.slice(14)))) table.style.removeProperty(name);
    if (!indexes.length) return;
    const headers = [...table.tHead.rows[0].cells];
    const measure = () => {
      let left = 0;
      for (const index of indexes) {
        // Rewriting an unchanged offset would restyle every pinned cell of the table.
        const name = `--pinned-left-${index}`, value = `${left}px`;
        if (table.style.getPropertyValue(name) !== value) table.style.setProperty(name, value);
        left += headers[index].getBoundingClientRect().width;
      }
    };
    measure();
    this.#observer = new ResizeObserver(measure);
    headers.forEach(header => this.#observer.observe(header));
  }
}
