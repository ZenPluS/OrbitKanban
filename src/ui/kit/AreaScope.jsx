// One area of the interface with its own text size (Settings › Fonts): Fluent's type ramp scaled like the --fs-<area> variables.
import { useMemo } from 'react';
import { FluentProvider, makeStyles } from '@fluentui/react-components';
import { useApp, useRegion } from '../view/AppContext.js';
import { FluentThemeBridge } from '../appearance/FluentThemeBridge.js';

const useStyles = makeStyles({ root: { display: 'contents' } });
// The area keeps the colors and the text size of the element it is drawn in; only the Fluent controls inside take its ramp.
// A frozen theme (the tokens of a moment, such as the color picker's while a theme is previewed) replaces the live colors.
const INHERIT = { backgroundColor: 'transparent', color: 'inherit', fontSize: 'inherit', lineHeight: 'inherit' };

export function AreaScope({ area, frozen, children }) {
  const app = useApp(), styles = useStyles();
  useRegion('fluent-theme');
  const settings = app.state.settingsDraft || app.state.data?.settings, percent = settings?.fontSizes?.[area] || 100;
  const theme = useMemo(() => ({ ...frozen, ...FluentThemeBridge.typography(percent) }), [frozen, percent]);
  return <FluentProvider theme={theme} className={styles.root} style={INHERIT} data-font-area={area}>{children}</FluentProvider>;
}
