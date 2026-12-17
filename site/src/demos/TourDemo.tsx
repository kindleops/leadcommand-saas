import { useState } from 'react';
import ProductDemo, { type ModuleKey } from './ProductDemo';

const STEPS: { key: ModuleKey; t: string; d: string; try: string }[] = [
  { key: 'command', t: 'Start in the command center', d: 'Replies, hot leads, offers, and contracts at a glance — with a focus list ranked by priority.', try: 'Click Marcus Webb in the focus list to open his conversation.' },
  { key: 'inbox', t: 'Work the inbox', d: 'Replies arrive classified, with the property and deal beside the thread.', try: 'Pick a suggested reply and press Queue. Then open the opted-out seller and try to message him.' },
  { key: 'pipeline', t: 'Move the deal', d: 'Ten stages, from ownership check to closed. Deal math updates beside every card.', try: 'Drag a card to the next stage, or use the arrows in the opportunity panel.' },
  { key: 'campaigns', t: 'Plan a campaign', d: 'Choose an audience and template, set local send windows, and see the eligibility waterfall.', try: 'Go through all four steps and schedule it. Nothing is sent.' },
  { key: 'map', t: 'Read the market', d: 'Master filters across equity, absentee ownership, and distress, on a live map.', try: 'Raise equity to 60% and switch to Opportunity heat.' },
  { key: 'automation', t: 'Watch automation decide', d: 'Each event is classified, checked against guardrails, and turned into a next step.', try: 'Choose “Seller opts out”, then “Reply after hours”.' },
  { key: 'analytics', t: 'Measure what works', d: 'Trends, template intelligence, and sender health.', try: 'Sort templates by opt-out rate, then check the sender numbers tab.' },
];

export default function TourDemo() {
  const [i, setI] = useState(0);
  const step = STEPS[i]!;
  const go = (k: ModuleKey) => { const n = STEPS.findIndex((s) => s.key === k); if (n >= 0) setI(n); };
  return (
    <div className="tour">
      <ol className="tour__steps" aria-label="Tour steps">
        {STEPS.map((s, n) => (
          <li key={s.key}>
            <button className={`tour__step${n === i ? ' is-on' : ''}${n < i ? ' is-done' : ''}`} aria-current={n === i ? 'step' : undefined} onClick={() => setI(n)}>
              <span className="tour__n">{String(n + 1).padStart(2, '0')}</span>
              <span className="tour__t">{s.t}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="tour__main">
        <div className="tour__brief" aria-live="polite">
          <div><p className="tour__h">{step.t}</p><p className="tour__d">{step.d}</p></div>
          <p className="tour__try"><span>Try it</span>{step.try}</p>
          <div className="tour__nav">
            <button className="btn btn--secondary btn--sm" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
            {i < STEPS.length - 1
              ? <button className="btn btn--primary btn--sm" onClick={() => setI(i + 1)} data-track="tour_next">Next step</button>
              : <a className="btn btn--signal btn--sm" href="/access" data-track="tour_complete_access">Request founding access</a>}
          </div>
        </div>
        <ProductDemo active={step.key} onChange={go} />
      </div>
    </div>
  );
}
