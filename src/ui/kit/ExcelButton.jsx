// Excel export of the current situation; ExcelExport opens its dialog for every button with data-excel-export.
import { useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

export function ExcelButton() {
  const { t } = useText();
  return <button type="button" className="button excel-button" data-excel-export="" title={t("Export the current situation to an Excel file")}><Icon name="excel" />Excel</button>;
}
