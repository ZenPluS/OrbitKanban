// Section of the in-app guide: heading, topics or shortcut table, and buttons to the places it describes.
import { Fragment } from 'react';
import { Button } from '@fluentui/react-components';
import { useApp, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';

const keyList = keys => keys.map((key, index) => <Fragment key={index}>{index > 0 && '+'}<kbd>{key}</kbd></Fragment>);

function GuideInline({ text }) {
  const render = (part, index) => typeof part === 'string' ? part
    : part.strong ? <strong key={index}>{part.strong.map(render)}</strong>
      : part.keys ? <Fragment key={index}>{keyList(part.keys)}</Fragment>
        : <code key={index}>{part.code}</code>;
  return useApp().guide.guideInline(text).map(render);
}

export function GuideSection({ section }) {
  const guide = useApp().guide, { term } = useText();
  return (
    <article className="panel guide-section" id={`guide-${section.id}`} data-guide-id={section.id} aria-labelledby={`guide-${section.id}-title`} hidden={section.hidden}>
      <header className="guide-section-head">
        <span className="guide-section-icon" aria-hidden="true"><Icon name={section.icon} family={section.family} /></span>
        <div><h2 id={`guide-${section.id}-title`} tabIndex={-1}>{section.name}</h2><p><GuideInline text={section.summary} /></p></div>
      </header>
      {section.shortcuts
        ? (
          <table className="guide-shortcuts">
            <thead><tr><th scope="col">{term("Shortcut")}</th><th scope="col">{term("Action")}</th></tr></thead>
            <tbody>
              {section.shortcuts.map(({ combos, description, hidden }, index) => (
                <tr key={index} data-guide-topic="" hidden={hidden}>
                  <td>{combos.map((keys, combo) => <Fragment key={combo}>{combo > 0 && <span className="guide-or">/</span>}<span className="guide-combo">{keyList(keys.map(term))}</span></Fragment>)}</td>
                  <td><GuideInline text={description} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )
        : (
          <div className="guide-topics">
            {section.topics.map((topic, index) => (
              <section key={index} className="guide-topic" data-guide-topic="" hidden={topic.hidden}>
                <h3>{term(topic.title)}{topic.desktop && <span className="guide-badge">{term("Desktop app only")}</span>}</h3>
                <ul>{topic.items.map((item, line) => <li key={line}><GuideInline text={item} /></li>)}</ul>
              </section>
            ))}
          </div>
        )}
      {section.go.length > 0 && (
        <div className="guide-actions">
          {section.go.map(target => <Button key={target.settings ?? `view-${target.view}`} size="small" data-guide-view={target.view} data-guide-settings={target.settings} onClick={() => guide.goTo(target)}>{guide.fillTerm("Go to {0}", target.label)}</Button>)}
        </div>
      )}
    </article>
  );
}
