import { useState } from 'react';
import { useDemo, WithDemo } from './store';
import { LineChart } from './LineChart';
import { IconCheck } from './icons';
import { tempChip } from './InboxDemo';

const DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Today'];

function CommandCenter({ onOpen }: { onOpen?: (module: string) => void }) {
  const { leads, tasks, toggleTask, events, select, data, stageIndex } = useDemo();
  const KPIS = data.kpis;
  const STAGES = data.vertical.stages;
  const [kpi, setKpi] = useState(KPIS[0]!.key);
  const k = KPIS.find((x) => x.key === kpi) ?? KPIS[0]!;
  const focus = [...leads].filter((l) => l.contact === 'contactable' && !STAGES[stageIndex(l.stage)]?.terminal).sort((a, b) => b.score - a.score).slice(0, 4);
  const activity = [...events.map((e) => ({ id: `e${e.id}`, text: e.text, at: e.at, live: true })), ...data.notifications.map((n) => ({ id: n.id, text: n.text, at: n.at, live: false }))].slice(0, 6);

  return (
    <div className="ix-cc">
      <div className="ix-kpis" role="group" aria-label="Key metrics, last 7 days">
        {KPIS.map((x) => (
          <button key={x.key} className="ix-kpi" aria-pressed={kpi === x.key} onClick={() => setKpi(x.key)}>
            <span className="ix-cap">{x.label}</span>
            <span className="ix-kpi__v">{x.value}</span>
            <span className="ix-kpi__d">{x.delta} <span className="ix-faint">vs prior 7d</span></span>
          </button>
        ))}
      </div>
      <div className="ix-cc__grid">
        <section className="ix-pane ix-cc__chart" aria-label={`${k.label} trend`}>
          <div className="ix-pane__head"><span className="ix-cap">{k.label} · 7 days</span></div>
          <div style={{ padding: '6px 10px 10px' }}><LineChart labels={DAYS} values={k.series} name={k.label} height={170} /></div>
        </section>
        <section className="ix-pane" aria-label="Focus list">
          <div className="ix-pane__head"><span className="ix-cap">Focus list</span><span className="ix-faint ix-mono" style={{ marginLeft: 'auto' }}>by priority</span></div>
          <div className="ix-pane__body">
            {focus.map((l) => (
              <button key={l.id} className="ix-row" onClick={() => { select(l.id); onOpen?.('inbox'); }}>
                <span className="ix-row__top">
                  <span className="ix-row__name">{l.name}</span>
                  <span className={tempChip(l.temp)} style={{ marginLeft: 'auto' }}>{l.score}</span>
                </span>
                <span className="ix-row__msg">{STAGES[stageIndex(l.stage)]!.short} · {l.next}</span>
              </button>
            ))}
          </div>
        </section>
        <section className="ix-pane" aria-label="Today’s tasks">
          <div className="ix-pane__head"><span className="ix-cap">Today</span><span className="ix-faint ix-mono" style={{ marginLeft: 'auto' }}>{tasks.filter((t) => !t.done).length} open</span></div>
          <ul className="ix-pane__body" style={{ listStyle: 'none' }}>
            {tasks.map((t) => (
              <li key={t.id}>
                <label className={`ix-task${t.done ? ' is-done' : ''}`}>
                  <input type="checkbox" className="sr-only" checked={t.done} onChange={() => toggleTask(t.id)} />
                  <span className="ix-task__box" aria-hidden="true">{t.done && <IconCheck size={11} />}</span>
                  <span className="ix-task__t">{t.title}</span>
                  <span className="ix-row__time">{t.done ? 'Done' : t.due}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
        <section className="ix-pane" aria-label="Live activity">
          <div className="ix-pane__head"><span className="ix-cap">Live activity</span><span className="ix-dot" style={{ marginLeft: 'auto' }} aria-hidden="true" /></div>
          <ul className="ix-pane__body" style={{ listStyle: 'none' }} aria-live="polite">
            {activity.map((a) => (
              <li key={a.id} className="ix-row" style={{ cursor: 'default' }}>
                <span className="ix-row__top"><span style={{ fontSize: 12.5, color: a.live ? 'var(--tx)' : 'var(--tx2)' }}>{a.text}</span><span className="ix-row__time">{a.at}</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function CommandCenterDemo(props: { onOpen?: (module: string) => void }) {
  return <WithDemo><CommandCenter {...props} /></WithDemo>;
}
