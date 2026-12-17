import { useEffect, useRef, useState } from 'react';
import { useDemo, WithDemo } from './store';
import { IconBolt, IconCheck, IconPlay, IconShield, IconSpark, IconArrowRight } from './icons';

const ICON = { event: IconBolt, classify: IconSpark, guards: IconShield, decision: IconArrowRight, outcome: IconCheck };

function Automation() {
  const { log, data } = useDemo();
  const SCENARIOS = data.scenarios;
  const [sid, setSid] = useState(SCENARIOS[0]!.id);
  const [step, setStep] = useState(5);
  const timer = useRef<number | undefined>(undefined);
  const sc = SCENARIOS.find((s) => s.id === sid) ?? SCENARIOS[0]!;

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
    log(`Automation: “${s.label}” → ${s.nodes[3]!.title}`, s.guard ? 'guard' : 'stage');
  };
  useEffect(() => () => window.clearInterval(timer.current), []);

  return (
    <div className="ix-split ix-auto">
      <div className="ix-pane">
        <div className="ix-pane__head"><span className="ix-cap">Incoming event</span></div>
        <div className="ix-pane__body" role="radiogroup" aria-label="Choose an event">
          {SCENARIOS.map((s) => (
            <button key={s.id} role="radio" aria-checked={s.id === sid} className="ix-row" onClick={() => run(s.id)}>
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
