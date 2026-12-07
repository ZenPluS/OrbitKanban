// One area of the interface with its own text size (Settings › Fonts): Fluent's type ramp scaled like the --fs-<area> variables.
import { useMemo } from 'react';
import { FluentProvider, makeStyles } from '@fluentui/react-components';
import { useApp, useRegion } from '../view/AppContext.js';
import { FluentThemeBridge } from '../appearance/FluentThemeBridge.js';

const useStyles = makeStyles({ root: { display: 'contents' } });
// The area keeps the colors and the text size of the element it is drawn in; only the Fluent controls inside take its ramp.
const INHERIT = { backgroundColor: 'transparent', color: 'inherit', fontSize: 'inherit', lineHeight: 'inherit' };

export function AreaScope({ area, children }) {
  const app = useApp(), styles = useStyles();
  useRegion('fluent-theme');
  const settings = app.state.settingsDraft || app.state.data?.settings, percent = settings?.fontSizes?.[area] || 100;
  const theme = useMemo(() => FluentThemeBridge.typography(percent), [percent]);
  return <FluentProvider theme={theme} className={styles.root} style={INHERIT} data-font-area={area}>{children}</FluentProvider>;
}
