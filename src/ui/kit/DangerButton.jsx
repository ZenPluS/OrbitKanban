// Destructive action on Fluent's Button: filled red to confirm a deletion, red text for the delete button of a form.
import { Button, makeStyles, mergeClasses, tokens } from '@fluentui/react-components';

const filled = (background, color = tokens.colorNeutralForegroundStaticInverted) => ({ backgroundColor: background, color, borderColor: 'transparent' });
const useStyles = makeStyles({
  filled: {
    ...filled(tokens.colorStatusDangerBackground3),
    ':hover': filled(tokens.colorStatusDangerBackground3Hover),
    ':hover:active': filled(tokens.colorStatusDangerBackground3Pressed)
  },
  text: {
    color: tokens.colorStatusDangerForeground1,
    ':hover': { color: tokens.colorStatusDangerForeground1 },
    ':hover:active': { color: tokens.colorStatusDangerForeground1 }
  }
});

export function DangerButton({ filled: isFilled = false, className, ref, ...props }) {
  const styles = useStyles(), tone = isFilled ? styles.filled : styles.text;
  return <Button ref={ref} type="button" {...props} appearance={isFilled ? 'primary' : 'secondary'} data-tone="danger" className={mergeClasses(!props.disabled && tone, className)} />;
}
