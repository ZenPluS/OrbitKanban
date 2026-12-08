// Fluent's Button sized for the app's bars: it follows the text scale (--fs) of its area like the fields and badges around it,
// takes the width of its content instead of Fluent's 96px minimum and becomes square when it only shows an icon.
import { Button, makeStyles, mergeClasses } from '@fluentui/react-components';

const SIZE = 'calc(32px * var(--fs, 1))';
const useStyles = makeStyles({
  root: { height: SIZE, minHeight: SIZE, minWidth: 'auto', paddingInline: 'calc(10px * var(--fs, 1))', whiteSpace: 'nowrap', flexShrink: 0 },
  iconOnly: { width: SIZE, minWidth: SIZE, maxWidth: SIZE, paddingInline: 0 }
});

export function BarButton({ className, ref, children, icon, ...props }) {
  const styles = useStyles(), iconOnly = Boolean(icon) && (children === undefined || children === null || children === false);
  return <Button ref={ref} type="button" {...props} icon={icon} className={mergeClasses(styles.root, iconOnly && styles.iconOnly, className)}>{children}</Button>;
}
