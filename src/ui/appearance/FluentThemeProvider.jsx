import { FluentProvider, makeStyles, webLightTheme } from '@fluentui/react-components';
import { useApp, useRegion } from '../view/AppContext.js';

const useStyles = makeStyles({ root: { display: 'contents' } });

export function FluentThemeProvider({ children }) {
  const app = useApp(), styles = useStyles();
  useRegion('fluent-theme');
  return <FluentProvider data-fluent-theme-root="" className={styles.root} style={{ fontSize: 'inherit', lineHeight: 'inherit' }} theme={app.themePainter.fluentTheme || webLightTheme}>{children}</FluentProvider>;
}
