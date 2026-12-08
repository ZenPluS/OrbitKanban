// Class of the nearest FluentProvider that only declares its theme's tokens as CSS variables, for surfaces drawn in a portal.
// Fluent's useThemeClassName() also carries the provider's own styles, among them the display: contents of the app's providers,
// which would take the box away from a toast or a menu; those surfaces set their colors and type from the tokens themselves.
import { useThemeClassName } from '@fluentui/react-components';

const ROOT = 'fui-FluentProvider';

export const useThemeVariables = () => useThemeClassName().split(/\s+/).filter(name => name.startsWith(ROOT) && name !== ROOT).join(' ');
