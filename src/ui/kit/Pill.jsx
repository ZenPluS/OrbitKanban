// Colored label of a status, an urgency or a tag.
import { classes } from './classes.js';

export function Pill({ name, color, extra }) {
  return <span className={classes('pill', extra)} style={{ '--pill': color }}><i />{name}</span>;
}
