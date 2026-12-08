// In-app guide page: search, contents and every section of GuideContent.
import { useLayoutEffect } from 'react';
import { useApp, useRegion, useText } from '../view/AppContext.js';
import { Icon } from '../view/Icon.jsx';
import { TextInput } from '../kit/TextInput.jsx';
import { GuideSection } from './GuideSection.jsx';

export function GuidePage() {
  const app = useApp(), { term } = useText(), guide = app.guide;
  useRegion('guide');
  // The contents entry depends on the layout, so it is marked once the page is in the document.
  useLayoutEffect(() => { guide.markGuideSection(); });
  const { sections, shown, status } = guide.guideModel();
  return (
    <div id="guide-page">
      <section className="page-heading">
        <div><h1>{term("Guide")}<span className="title-dot">.</span></h1><p>{term("Everything OrbitKanban can do, explained step by step.")}</p></div>
        <div className="heading-actions"><TextInput id="guide-search" className="guide-search" type="search" placeholder={term("Search the guide…")} aria-label={term("Search the guide")} autoComplete="off" spellCheck="false" value={app.state.guideQuery} contentBefore={<Icon name="search" />} onChange={event => guide.search(event.target.value)} /></div>
      </section>
      <div className="guide-layout">
        <nav className="guide-nav" aria-label={term("Guide contents")}>
          {sections.map(section => (
            <button key={section.id} type="button" className="guide-nav-link" data-guide-section={section.id} hidden={section.hidden} onClick={() => guide.showGuideSection(section.id)}>
              <span className="settings-tab-icon" aria-hidden="true"><Icon name={section.icon} family={section.family} /></span><span className="guide-nav-text">{section.name}</span>
            </button>
          ))}
        </nav>
        <div className="guide-body">
          <p className="sr-only" id="guide-status" role="status" aria-live="polite">{status}</p>
          <p className="panel guide-empty" id="guide-empty" hidden={shown > 0}>{term("No topics match your search.")}</p>
          {sections.map(section => <GuideSection key={section.id} section={section} />)}
        </div>
      </div>
    </div>
  );
}
