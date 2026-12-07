// Prompt shown when unsaved settings would be lost: cancel, discard them or save them, then continue.
import { Button } from '@fluentui/react-components';
import { DialogHeading } from '../kit/DialogHeading.jsx';
import { useApp, useText } from '../view/AppContext.js';

const PROMPTS = {
  switch: ["Save settings before switching organization?", "You have unsaved changes. Save or discard them before switching organization.", "Discard and switch", "Save and switch"],
  continue: ["Save settings before continuing?", "You have unsaved changes. Save or discard them before continuing.", "Discard and continue", "Save and continue"],
  transfer: ["Save settings before continuing?", "You have unsaved changes: export and import use the saved settings. Save or discard them before continuing.", "Discard and continue", "Save and continue"]
};

export function SettingsSavePrompt({ purpose, onDiscard, onSave }) {
  const app = useApp(), { t } = useText(), [title, message, discard, save] = PROMPTS[purpose].map(text => t(text));
  return (
    <>
      <DialogHeading title={title} close={false} />
      <p className="confirm-message">{message}</p>
      <div className="modal-actions"><span className="spacer" /><Button type="button" data-close="">{t("Cancel")}</Button><Button type="button" id="discard-switch" onClick={app.notifier.action(onDiscard)}>{discard}</Button><Button type="button" appearance="primary" id="save-switch" onClick={app.notifier.action(onSave)}>{save}</Button></div>
    </>
  );
}
