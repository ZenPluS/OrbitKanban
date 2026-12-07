// Area of the current view, or the error shown when the workspace cannot be opened.
import { useApp } from '../view/AppContext.js';
import { CONTENT_VIEWS } from './ContentViews.js';
import { FatalError } from './FatalError.jsx';

export function ContentHost() {
  const app = useApp(), { state } = app, View = CONTENT_VIEWS[app.shell.contentView];
  return <div id="content">{state.bootError ? <FatalError message={state.bootError} /> : View ? <View /> : null}</div>;
}
