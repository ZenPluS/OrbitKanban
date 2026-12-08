// Excel export of the current situation; ExcelExport opens its dialog for every button with data-excel-export.
import { useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { BarButton } from './BarButton.jsx';

export function ExcelButton() {
  const { t } = useText();
  return <BarButton className="excel-button" data-excel-export="" title={t("Export the current situation to an Excel file")} icon={<Icon name="excel" />}>Excel</BarButton>;
}
