// Undo/redo history per organization and saving of workspace changes.
import { Component } from '../core/Component.js';
import { ArchiveValidator, ColumnCleanup, TaskGroups } from '../shared.js';

export class ChangeHistory extends Component {
  #historyFor(collection, organizationId = this.state.activeOrganizationId) {
    if (!collection.has(organizationId)) collection.set(organizationId, []);
    return collection.get(organizationId);
  }
  clearHistory(organizationId) {
    if (organizationId) { this.state.undoHistory.delete(organizationId); this.state.redoHistory.delete(organizationId); }
    else { this.state.undoHistory.clear(); this.state.redoHistory.clear(); }
    this.updateHistoryButtons();
  }
  // Undo and redo wait while a save, an organization change or an unsaved settings draft is pending.
  availability() {
    if (!this.state.data) return { undo: false, redo: false };
    const blocked = this.state.saving || this.state.organizationBusy || this.app.shell.settingsDraftPending(), id = this.state.activeOrganizationId;
    return { undo: !blocked && Boolean(this.state.undoHistory.get(id)?.length), redo: !blocked && Boolean(this.state.redoHistory.get(id)?.length) };
  }
  updateHistoryButtons() { this.app.view.refresh('topbar'); }
  #showSaveStatus(status) {
    this.state.saveStatus = status;
    this.updateHistoryButtons();
  }
  #recordHistory(organizationId, before, after) {
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    const undo = this.#historyFor(this.state.undoHistory, organizationId);
    if (undo.length && JSON.stringify(undo.at(-1).after) !== JSON.stringify(before)) undo.length = 0;
    undo.push({ before: structuredClone(before), after: structuredClone(after) });
    if (undo.length > this.state.HISTORY_LIMIT) undo.splice(0, undo.length - this.state.HISTORY_LIMIT);
    this.#historyFor(this.state.redoHistory, organizationId).length = 0;
    this.updateHistoryButtons();
  }
  async changeHistory(direction) {
    if (this.state.saving || this.state.organizationBusy || this.$('#modal').open || this.app.shell.settingsDraftPending()) return;
    const undo = this.#historyFor(this.state.undoHistory), redo = this.#historyFor(this.state.redoHistory);
    const source = direction === 'undo' ? undo : redo, targetStack = direction === 'undo' ? redo : undo;
    const entry = source.at(-1);
    if (!entry) return;
    const expected = direction === 'undo' ? entry.after : entry.before;
    if (JSON.stringify(this.state.data) !== JSON.stringify(expected)) {
      this.clearHistory(this.state.activeOrganizationId);
      this.app.notifier.notify("History no longer matches the current data; undo and redo have been cleared.", true);
      return;
    }
    const organizationId = this.state.activeOrganizationId;
    this.state.saving = true;
    this.#showSaveStatus('saving');
    try {
      const snapshot = await this.workspaceApi.save(structuredClone(direction === 'undo' ? entry.before : entry.after), organizationId, undefined, this.state.revision);
      this.app.shell.adoptSnapshot(snapshot);
      source.pop();
      targetStack.push(entry);
      if (targetStack.length > this.state.HISTORY_LIMIT) targetStack.splice(0, targetStack.length - this.state.HISTORY_LIMIT);
      this.#showSaveStatus('saved');
      this.app.shell.rerenderPreservingView();
      this.app.notifier.notify(direction === 'undo' ? "Change undone." : "Change redone.");
    } catch (error) {
      if (error.code === 'conflict') {
        this.app.shell.adoptSnapshot(await this.workspaceApi.load(organizationId));
        this.clearHistory(organizationId);
        this.app.shell.rerenderPreservingView();
        this.app.notifier.notify("The data changed in another window; undo and redo have been cleared.", true);
        return;
      }
      this.#showSaveStatus('failed');
      throw error;
    } finally {
      this.state.saving = false;
      this.updateHistoryButtons();
      this.app.shell.flushPendingChange();
    }
  }
  async commit(change, organizationName) {
    if (this.state.saving || this.state.organizationBusy) throw new Error(this.t("A save is in progress. Please try again in a moment."));
    const build = () => {
      if (typeof change !== 'function') return change;
      const next = structuredClone(this.state.data);
      change(next);
      return TaskGroups.prune(ColumnCleanup.pruneReferences(next));
    };
    const organizationId = this.state.activeOrganizationId;
    let before = structuredClone(this.state.data);
    let next = ArchiveValidator.validateData(build());
    this.state.saving = true;
    this.#showSaveStatus('saving');
    try {
      let saved;
      try { saved = await this.workspaceApi.save(next, organizationId, organizationName, this.state.revision); }
      catch (error) {
        if (error.code !== 'conflict' || typeof change !== 'function') throw error;
        const fresh = await this.workspaceApi.load(organizationId);
        if (fresh.activeOrganizationId !== organizationId) throw Object.assign(new Error(this.t("This organization no longer exists.")), { code: 'missing-organization' });
        this.app.shell.adoptSnapshot(fresh);
        before = structuredClone(this.state.data);
        next = ArchiveValidator.validateData(build());
        saved = await this.workspaceApi.save(next, organizationId, organizationName, this.state.revision);
      }
      this.app.shell.adoptSnapshot(saved);
      this.#recordHistory(organizationId, before, saved.data);
      this.#showSaveStatus('saved');
    } catch (error) {
      this.#showSaveStatus('failed');
      if (error.code === 'missing-organization') this.state.pendingChange = { forced: true };
      throw error;
    } finally { this.state.saving = false; this.updateHistoryButtons(); this.app.shell.flushPendingChange(); }
  }
}
