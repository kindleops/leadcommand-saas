import { useMemo, useState } from 'react';
import { FUNNEL_SERIES, NUMBER_PERF, TEMPLATE_PERF, WEEKS } from '../data/demo';
import { LineChart } from './LineChart';
import { WithDemo } from './store';

const METRICS = [
  { key: 'sent', label: 'Messages sent' },
  { key: 'replies', label: 'Replies' },
  { key: 'qualified', label: 'Qualified leads' },
  { key: 'offers', label: 'Offers made' },
] as const;
type MetricKey = (typeof METRICS)[number]['key'];
type TplKey = 'sent' | 'reply' | 'positive' | 'optout';

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

function Analytics() {
  const [metric, setMetric] = useState<MetricKey>('replies');
  const [tab, setTab] = useState<'templates' | 'senders'>('templates');
  const [sort, setSort] = useState<{ key: TplKey; dir: 1 | -1 }>({ key: 'positive', dir: -1 });
  const s = FUNNEL_SERIES;
  const totals = { sent: sum(s.sent), replies: sum(s.replies), qualified: sum(s.qualified), offers: sum(s.offers) };
  const rows = useMemo(() => [...TEMPLATE_PERF].sort((a, b) => (a[sort.key] - b[sort.key]) * sort.dir), [sort]);
  const th = (key: TplKey, label: string) => (
    <th className="r" aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button onClick={() => setSort((p) => ({ key, dir: p.key === key ? ((-p.dir) as 1 | -1) : -1 }))}>{label}{sort.key === key ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}</button>
    </th>
  );

  return (
    <div className="ix-an">
      <div className="ix-kpis" role="group" aria-label="Choose a metric, last 8 weeks">
        {METRICS.map((m) => (
          <button key={m.key} className="ix-kpi" aria-pressed={metric === m.key} onClick={() => setMetric(m.key)}>
            <span className="ix-cap">{m.label}</span>
            <span className="ix-kpi__v">{totals[m.key].toLocaleString()}</span>
            <span className="ix-kpi__d" style={{ color: 'var(--mu)' }}>
              {m.key === 'sent' ? '8 weeks' : `${((totals[m.key] / totals.sent) * 100).toFixed(m.key === 'offers' ? 2 : 1)}% of sent`}
            </span>
          </button>
        ))}
      </div>
      <div className="ix-an__grid">
        <section className="ix-pane" aria-label="Trend">
          <div className="ix-pane__head"><span className="ix-cap">{METRICS.find((m) => m.key === metric)!.label} · weekly</span></div>
          <div style={{ padding: '6px 10px 10px' }}>
            <LineChart labels={WEEKS} values={s[metric]} name={METRICS.find((m) => m.key === metric)!.label} height={200} />
          </div>
        </section>
        <section className="ix-pane" aria-label="Performance breakdown">
          <div className="ix-pane__head">
            <div className="ix-seg" role="group" aria-label="Breakdown">
              <button aria-pressed={tab === 'templates'} onClick={() => setTab('templates')}>Templates</button>
              <button aria-pressed={tab === 'senders'} onClick={() => setTab('senders')}>Sender numbers</button>
            </div>
          </div>
          <div className="ix-pane__body" style={{ overflowX: 'auto' }}>
            {tab === 'templates' ? (
              <table className="ix-table ix-table--sort">
                <thead><tr><th>Template</th>{th('sent', 'Sent')}{th('reply', 'Reply %')}{th('positive', 'Positive %')}{th('optout', 'Opt-out %')}</tr></thead>
                <tbody>{rows.map((r) => (
                  <tr key={r.name}><td>{r.name}</td><td className="r">{r.sent.toLocaleString()}</td><td className="r">{r.reply.toFixed(1)}</td><td className="r ix-strong">{r.positive.toFixed(1)}</td><td className="r">{r.optout.toFixed(1)}</td></tr>
                ))}</tbody>
              </table>
            ) : (
              <table className="ix-table">
                <thead><tr><th>Number</th><th>Market</th><th className="r">Delivered %</th><th className="r">Reply %</th><th>Health</th></tr></thead>
                <tbody>{NUMBER_PERF.map((n) => (
                  <tr key={n.number}>
                    <td className="ix-mono">{n.number}</td><td>{n.market}</td><td className="r">{n.delivered.toFixed(1)}</td><td className="r">{n.reply.toFixed(1)}</td>
                    <td><span className={`ix-chip ${n.health === 'healthy' ? 'ix-chip--ok' : n.health === 'watch' ? 'ix-chip--warm' : 'ix-chip--bad'}`}>{n.health === 'healthy' ? '● Healthy' : n.health === 'watch' ? '▲ Watch' : '■ Paused'}</span></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
          <p className="ix-muted" style={{ padding: '10px 12px', fontSize: 12, borderTop: '1px solid var(--ln)' }}>
            {tab === 'templates' ? 'Sort by any column. Templates with high opt-out and low positive rates are flagged for retirement.' : 'Paused numbers stop sending automatically; a market never borrows another market’s numbers.'}
          </p>
        </section>
      </div>
    </div>
  );
}

export default function AnalyticsDemo() {
  return <WithDemo><Analytics /></WithDemo>;
}
