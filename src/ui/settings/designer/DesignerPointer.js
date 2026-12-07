// Pointer mechanics of the form designer: dragging fields, sections and components with a drop indicator and a ghost, and resizing the window from its edges.
import { TaskLayout } from '../../shared.js';

export class DesignerPointer {
  constructor(designer, session) {
    this.designer = designer;
    this.session = session;
    this.dialog = session.dialog;
  }
  get #indicator() { return this.dialog.querySelector('.designer-drop-indicator'); }
  get #ghost() { return this.dialog.querySelector('.designer-drag-ghost'); }
  #showIndicator(rect, horizontal) {
    const indicator = this.#indicator;
    if (!rect) { indicator.hidden = true; return; }
    indicator.hidden = false;
    indicator.classList.toggle('is-horizontal', horizontal);
    Object.assign(indicator.style, horizontal ? { left: `${rect.left}px`, top: `${rect.top - 2}px`, width: `${rect.width}px`, height: '4px' } : { left: `${rect.left - 2}px`, top: `${rect.top}px`, width: '4px', height: `${rect.height}px` });
  }
  #fieldTarget(x, y, id) {
    const element = document.elementFromPoint(x, y), { scale } = this.session;
    if (!element || !this.dialog.contains(element)) return null;
    if (element.closest('.designer-palette')) return this.session.locate(id) ? { type: 'palette' } : null;
    const empty = element.closest('[data-empty-column]');
    if (empty) { const box = empty.getBoundingClientRect(); return { type: 'new-section', column: Number(empty.dataset.emptyColumn), rect: { left: box.left, top: box.top + box.height / 2, width: box.width }, horizontal: true }; }
    let section = element.closest('[data-designer-section]');
    if (!section) {
      const column = element.closest('.task-form-column');
      if (!column) return null;
      const sections = [...column.querySelectorAll(':scope > [data-designer-section]')];
      section = sections.find(item => y <= item.getBoundingClientRect().bottom) || sections.at(-1);
      if (!section) return null;
    }
    const items = [...section.querySelectorAll(':scope > .task-form-grid > .designer-item')].filter(item => item.dataset.designerField !== id);
    let index = items.findIndex(item => { const box = item.getBoundingClientRect(); return y < box.top || (y <= box.bottom && x < box.left + box.width / 2); });
    if (index < 0) index = items.length;
    let rect, horizontal = false;
    if (items[index]) { const box = items[index].getBoundingClientRect(); rect = { left: box.left - 5 * scale, top: box.top, height: box.height }; }
    else if (items.length) { const box = items.at(-1).getBoundingClientRect(); rect = { left: box.right + 5 * scale, top: box.top, height: box.height }; }
    else { const box = section.querySelector('.task-form-grid').getBoundingClientRect(); rect = { left: box.left, top: box.top + box.height / 2, width: box.width }; horizontal = true; }
    return { type: 'section', id: section.dataset.designerSection, index, rect, horizontal };
  }
  #sectionTarget(x, y, id) {
    const element = document.elementFromPoint(x, y), column = element && this.dialog.contains(element) && element.closest('.task-form-column');
    if (!column) return null;
    const sections = [...column.querySelectorAll(':scope > [data-designer-section]')].filter(item => item.dataset.designerSection !== id);
    let index = sections.findIndex(item => { const box = item.getBoundingClientRect(); return y < box.top + box.height / 2; });
    if (index < 0) index = sections.length;
    const columnBox = column.getBoundingClientRect(), gap = 9 * this.session.scale;
    const top = sections[index] ? sections[index].getBoundingClientRect().top - gap : sections.length ? sections.at(-1).getBoundingClientRect().bottom + gap : columnBox.top + 12;
    return { type: 'column', column: Number(column.dataset.layoutColumn), index, rect: { left: columnBox.left, top, width: columnBox.width }, horizontal: true };
  }
  #autoScroll = () => {
    const drag = this.session.drag;
    if (!drag?.active) return;
    const stage = this.dialog.querySelector('#designer-stage'), box = stage.getBoundingClientRect(), edge = 48;
    const dy = drag.y < box.top + edge ? -12 : drag.y > box.bottom - edge ? 12 : 0, dx = drag.x < box.left + edge && drag.x > box.left ? -12 : drag.x > box.right - edge && drag.x < box.right ? 12 : 0;
    if (dx || dy) { stage.scrollBy(dx, dy); this.#updateDrag(); }
    drag.frame = requestAnimationFrame(this.#autoScroll);
  };
  #updateDrag() {
    const drag = this.session.drag;
    this.#ghost.style.transform = `translate(${drag.x + 14}px, ${drag.y + 12}px)`;
    drag.target = drag.source.type === 'field' ? this.#fieldTarget(drag.x, drag.y, drag.source.id) : this.#sectionTarget(drag.x, drag.y, drag.source.id);
    this.dialog.classList.toggle('is-removing', drag.target?.type === 'palette');
    this.#showIndicator(drag.target?.rect, drag.target?.horizontal);
  }
  endDrag(apply) {
    const { session, designer, dialog } = this, current = session.drag;
    session.drag = null;
    cancelAnimationFrame(current.frame);
    for (const [type, listener] of Object.entries(current.listeners)) window.removeEventListener(type, listener, true);
    this.#indicator.hidden = this.#ghost.hidden = true;
    dialog.classList.remove('is-dragging', 'is-removing');
    dialog.querySelectorAll('.is-drag-source').forEach(element => element.classList.remove('is-drag-source'));
    if (!current.active) { current.click?.(); return; }
    const { source, target } = current;
    if (!apply || !target) return;
    if (source.type === 'field') {
      const name = designer.fieldName(source.id);
      if (target.type === 'palette') { designer.mutate(() => session.removeField(source.id)); designer.announce(designer.app.transfer.fillText("“{0}” removed from the form.", name)); return; }
      if (target.type === 'new-section') {
        const section = session.newSection(session.byId.get(source.id).type === 'richtext' ? 1 : 2, designer.uid);
        designer.mutate(() => { session.insertSection(section, target.column, 0); session.placeField(source.id, section.id, 0); });
      } else designer.mutate(() => session.placeField(source.id, target.id, target.index));
      designer.select('field', source.id, { focus: true });
      designer.announce(designer.app.transfer.fillText("“{0}” moved.", name));
      return;
    }
    if (source.type === 'new-section') { designer.addSection(source.columns, target.column, target.index); return; }
    designer.mutate(() => session.moveSection(source.id, target.column, target.index));
    designer.select('section', source.id, { focus: true });
    designer.announce(designer.t("Section moved."));
  }
  #beginPointer(event, source, click) {
    const { session, dialog } = this;
    if (session.drag || event.button !== 0 || !event.isPrimary) return;
    const listeners = {
      pointermove: move => {
        const drag = session.drag;
        if (move.pointerId !== event.pointerId) return;
        drag.x = move.clientX; drag.y = move.clientY;
        if (!drag.active && Math.hypot(drag.x - event.clientX, drag.y - event.clientY) < 4) return;
        move.preventDefault();
        if (!drag.active) {
          drag.active = true;
          dialog.classList.add('is-dragging');
          source.element?.classList.add('is-drag-source');
          this.#ghost.textContent = source.label;
          this.#ghost.hidden = false;
          drag.frame = requestAnimationFrame(this.#autoScroll);
        }
        this.#updateDrag();
      },
      pointerup: up => { if (up.pointerId === event.pointerId) this.endDrag(true); },
      pointercancel: () => this.endDrag(false),
      keydown: key => { if (key.key === 'Escape' && session.drag?.active) { key.preventDefault(); key.stopPropagation(); this.endDrag(false); this.designer.announce(this.designer.t("Move cancelled.")); } }
    };
    session.drag = { source, click, listeners, active: false, x: event.clientX, y: event.clientY, frame: 0, target: null };
    for (const [type, listener] of Object.entries(listeners)) window.addEventListener(type, listener, true);
  }
  #beginResize(event, edge) {
    const { session, designer, dialog } = this;
    if (session.drag || event.button !== 0) return;
    event.preventDefault();
    const start = { x: event.clientX, y: event.clientY, width: session.layout.width, height: session.layout.height || designer.autoHeight() };
    const before = session.snapshot();
    session.frozen = true;
    dialog.classList.add('is-resizing');
    const clamp = (value, { min, max }) => Math.max(min, Math.min(max, Math.round(value / 10) * 10));
    // Like legacy, Escape during a resize closes the designer; closing only drops the listeners (session.resize.cleanup).
    const cleanup = () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      if (session.resize?.cleanup === cleanup) session.resize = null;
      session.frozen = false;
      dialog.classList.remove('is-resizing');
    };
    const move = pointer => {
      if (designer.session !== session) { cleanup(); return; }
      if (edge.includes('e')) session.layout.width = clamp(start.width + 2 * (pointer.clientX - start.x) / session.scale, TaskLayout.TASK_LAYOUT.width);
      if (edge.includes('s')) session.layout.height = clamp(start.height + (pointer.clientY - start.y) / session.scale, TaskLayout.TASK_LAYOUT.height);
      designer.paint({ props: false });
    };
    const up = () => {
      cleanup();
      if (designer.session !== session) return;
      if (session.snapshot() !== before) { session.undoStack.push(before); session.redoStack.length = 0; session.lastKey = ''; }
      session.selection = { type: 'form' };
      designer.paint();
    };
    session.resize = { cleanup };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
  }
  pointerDown(event) {
    const { session, designer } = this, grip = event.target.closest('[data-grip]');
    if (grip) { this.#beginResize(event, grip.dataset.grip); return; }
    const item = event.target.closest('.designer-item'), palette = event.target.closest('[data-palette-field]'), component = event.target.closest('[data-add-section]');
    const section = !item && event.target.closest('[data-designer-section]');
    if (item) this.#beginPointer(event, { type: 'field', id: item.dataset.designerField, element: item, label: designer.fieldName(item.dataset.designerField) }, () => designer.select('field', item.dataset.designerField, { focus: true }));
    else if (palette) this.#beginPointer(event, { type: 'field', id: palette.dataset.paletteField, element: palette, label: designer.fieldName(palette.dataset.paletteField) }, () => {
      const id = palette.dataset.paletteField;
      if (session.placedIds().has(id)) designer.select('field', id, { focus: true }); else designer.select('field', id);
    });
    else if (component) this.#beginPointer(event, { type: 'new-section', columns: Number(component.dataset.addSection), label: component.textContent.trim() }, () => designer.addSection(Number(component.dataset.addSection)));
    else if (section) this.#beginPointer(event, { type: 'section', id: section.dataset.designerSection, element: section, label: section.querySelector('.designer-section-tab').textContent }, () => designer.select('section', section.dataset.designerSection, { focus: true }));
    else if (event.target.closest('.designer-canvas') && !event.target.closest('.designer-size')) designer.select('form');
  }
}
