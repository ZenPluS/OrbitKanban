// Prompt shown when unsaved settings would be lost: cancel, discard them or save them, then continue.
import { useApp, useText } from '../view/AppContext.js';

const PROMPTS = {
  switch: ["Save settings before switching organization?", "You have unsaved changes. Save or discard them before switching organization.", "Discard and switch", "Save and switch"],
  transfer: ["Save settings before continuing?", "You have unsaved changes: export and import use the saved settings. Save or discard them before continuing.", "Discard and continue", "Save and continue"]
};

export function SettingsSavePrompt({ purpose, onDiscard, onSave }) {
  const app = useApp(), { t } = useText(), [title, message, discard, save] = PROMPTS[purpose].map(text => t(text));
  return (
    <>
      <div className="modal-heading"><h2>{title}</h2></div>
      <p className="confirm-message">{message}</p>
      <div className="modal-actions"><button className="button" data-close="">{t("Cancel")}</button><button className="button" id="discard-switch" onClick={app.notifier.action(onDiscard)}>{discard}</button><button className="button primary" id="save-switch" onClick={app.notifier.action(onSave)}>{save}</button></div>
    </>
  );
}
