import { useEffect, useRef, useState } from 'react';
import { useDemo, WithDemo } from './store';
import { IconBolt, IconCheck, IconPlay, IconShield, IconSpark, IconArrowRight } from './icons';

type Node = { k: 'event' | 'classify' | 'guards' | 'decision' | 'outcome'; title: string; lines: string[]; tone?: 'ok' | 'warn' | 'stop' };
type Scenario = { id: string; label: string; inbound: string; at: string; nodes: Node[] };

const SCENARIOS: Scenario[] = [
  { id: 'price', label: 'Seller names a price', inbound: 'I was thinking around 175 but open to talk', at: '9:03 AM local',
    nodes: [
      { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2041 · thread L-2041', 'Delivered via sender (555) 010-0101'] },
      { k: 'classify', title: 'Intent: Gives asking price', lines: ['Extracted asking price: $175,000', 'Sentiment: open · Language: English'] },
      { k: 'guards', title: 'Guards passed', lines: ['Not suppressed · Not opted out', 'Inside 8 AM–9 PM local window'], tone: 'ok' },
      { k: 'decision', title: 'Advance S2 → S3 Asking price', lines: ['Temperature → Hot', 'Recommend condition question template'] },
      { k: 'outcome', title: 'Operator notified, follow-up staged', lines: ['Thread moved to Priority', 'Reply drafted for review'] },
    ] },
  { id: 'stop', label: 'Seller opts out', inbound: 'STOP', at: '6:20 AM local',
    nodes: [
      { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-1998 · thread L-1998'] },
      { k: 'classify', title: 'Intent: Opt-out', lines: ['Binding opt-out detected', 'Covers STOP and plain-language requests'] },
      { k: 'guards', title: 'Suppression enforced', lines: ['Number added to suppression list', '2 pending messages cancelled'], tone: 'stop' },
      { k: 'decision', title: 'No reply — ever', lines: ['Contactability → Opted out', 'All future sends blocked at queue'] },
      { k: 'outcome', title: 'Thread moved to Suppressed', lines: ['Audit trail recorded', 'Excluded from every campaign'] },
    ] },
  { id: 'wrong', label: 'Wrong number', inbound: 'Wrong number, I don’t own any house', at: '11:15 AM local',
    nodes: [
      { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2033 · property 55 Cobble Creek Ct'] },
      { k: 'classify', title: 'Intent: Wrong number', lines: ['Phone marked wrong for this owner'] },
      { k: 'guards', title: 'Phone retired', lines: ['Number excluded from future targeting'], tone: 'warn' },
      { k: 'decision', title: 'Contact resolution waterfall', lines: ['Property stays active', 'Next eligible contact selected'] },
      { k: 'outcome', title: 'Ownership check queued to next contact', lines: ['Scheduled inside local window', 'Same sender for continuity'] },
    ] },
  { id: 'late', label: 'Reply after hours', inbound: 'Yes I’d sell if the price is right', at: '10:47 PM local',
    nodes: [
      { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2029 · thread L-2029'] },
      { k: 'classify', title: 'Intent: Interested', lines: ['Conditional interest · Language: English'] },
      { k: 'guards', title: 'Quiet hours — deferred', lines: ['10:47 PM is outside 8 AM–9 PM local', 'Reply held until 8:00 AM'], tone: 'warn' },
      { k: 'decision', title: 'Advance S1 → S2 Interest probe', lines: ['Temperature → Warm'] },
      { k: 'outcome', title: 'Reply queued for 8:00 AM', lines: ['Operator sees it first in New replies'] },
    ] },
  { id: 'offer', label: 'Seller asks for an offer', inbound: 'What would you pay for it?', at: '2:30 PM local',
    nodes: [
      { k: 'event', title: 'Inbound SMS', lines: ['From (555) 010-2038 · thread L-2038'] },
      { k: 'classify', title: 'Intent: Requests offer', lines: ['Condition and asking price already captured'] },
      { k: 'guards', title: 'Guards passed', lines: ['Contactable · Inside local window'], tone: 'ok' },
      { k: 'decision', title: 'Offer prepared — human review required', lines: ['Offers are never sent automatically', 'Deal math attached for the operator'] },
      { k: 'outcome', title: 'Review task created', lines: ['Appears in Needs review', 'Operator approves, edits, or declines'] },
    ] },
];

const ICON = { event: IconBolt, classify: IconSpark, guards: IconShield, decision: IconArrowRight, outcome: IconCheck };

function Automation() {
  const { log } = useDemo();
  const [sid, setSid] = useState(SCENARIOS[0]!.id);
  const [step, setStep] = useState(5);
  const timer = useRef<number | undefined>(undefined);
  const sc = SCENARIOS.find((s) => s.id === sid)!;

  const run = (id: string) => {
    window.clearInterval(timer.current);
    setSid(id);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setStep(5); return; }
    setStep(1);
    let i = 1;
    timer.current = window.setInterval(() => {
      i += 1; setStep(i);
      if (i >= 5) window.clearInterval(timer.current);
    }, 280);
    const s = SCENARIOS.find((x) => x.id === id)!;
    log(`Automation: “${s.label}” → ${s.nodes[3]!.title}`, s.id === 'stop' ? 'guard' : 'stage');
  };
  useEffect(() => () => window.clearInterval(timer.current), []);

  return (
    <div className="ix-split ix-auto">
      <div className="ix-pane">
        <div className="ix-pane__head"><span className="ix-cap">Incoming event</span></div>
        <div className="ix-pane__body" role="radiogroup" aria-label="Choose an event">
          {SCENARIOS.map((s) => (
            <button key={s.id} role="radio" aria-checked={s.id === sid} className="ix-row" aria-selected={s.id === sid} onClick={() => run(s.id)}>
              <span className="ix-row__top"><span className="ix-row__name">{s.label}</span><span className="ix-row__time">{s.at}</span></span>
              <span className="ix-row__msg">“{s.inbound}”</span>
            </button>
          ))}
        </div>
      </div>
      <div className="ix-pane">
        <div className="ix-pane__head">
          <span className="ix-cap">Event → decision → outcome</span>
          <button className="ix-btn" style={{ marginLeft: 'auto' }} onClick={() => run(sid)}><IconPlay size={12} /> Replay</button>
        </div>
        <div className="ix-pane__body">
          <ol className="ix-flow" aria-live="polite">
            {sc.nodes.map((n, i) => {
              const Icon = ICON[n.k];
              const state = i < step ? 'done' : 'idle';
              return (
                <li key={n.k} className={`ix-flow__node is-${state}${n.tone ? ` tone-${n.tone}` : ''}`}>
                  <span className="ix-flow__icon"><Icon size={14} /></span>
                  <div className="ix-flow__body">
                    <div className="ix-cap">{n.k}</div>
                    <div className="ix-strong">{n.title}</div>
                    {n.lines.map((l) => <div key={l} className="ix-muted" style={{ fontSize: 12 }}>{l}</div>)}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function AutomationDemo() {
  return <WithDemo><Automation /></WithDemo>;
}
