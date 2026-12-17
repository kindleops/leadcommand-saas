import { useEffect, useRef, useState } from 'react';
import './hero.css';

/** Hero storyboard: one inbound message flowing through LeadCommand, in four industries. SSR renders the first story's final frame. */
type Story = {
  industry: string; contact: string; initials: string; title: string; inbound: string; intent: string; extract: string;
  from: string; to: string; toN: number; stages: number; temp: string; recordCap: string; visual: 'parcel' | 'account';
  kv: [string, string][]; at: string; others: [string, string][];
};
const STORIES: Story[] = [
  { industry: 'Real estate', contact: 'Marcus Webb', initials: 'MW', title: '1418 Larkspur Ln', inbound: 'Tenant moves out next month. I was thinking around 175 but open to talk.',
    intent: 'Gives asking price', extract: 'Asking $175,000', from: 'S2 Interest', to: 'S3 Asking price', toN: 3, stages: 10, temp: 'Hot', recordCap: 'Property record', visual: 'parcel',
    kv: [['Est. value', '$214,000'], ['Equity', '72%'], ['Next', 'Confirm condition']], at: '9:03 AM',
    others: [['Priya Nandakumar', 'Asked if we’re agents'], ['Alan Pruitt', 'Waiting on spouse'], ['Rosa Delgado', 'Follow up in spring']] },
  { industry: 'Home services · preview', contact: 'Tasha Greene', initials: 'TG', title: 'No cooling · 27 Alder Ct', inbound: 'AC is blowing warm air and upstairs is 84 degrees. Can someone come today?',
    intent: 'Urgent service request', extract: 'Replied in 0:48', from: 'J1 New request', to: 'J2 Contacted', toN: 2, stages: 7, temp: 'Emergency', recordCap: 'Job', visual: 'parcel',
    kv: [['Equipment age', '14 yrs'], ['Offered', 'Today 1–3 PM'], ['Next', 'Assign technician']], at: '11:02 AM',
    others: [['Owen Mercer', 'Financing question'], ['Ben Okafor', 'Picked Wednesday'], ['Sam Whitlock', 'Price question']] },
  { industry: 'Roofing · preview', contact: 'Maria Okonkwo', initials: 'MO', title: '418 Cottonwood Ln', inbound: 'Insurance approved it! Sent you the letter.',
    intent: 'Claim approved', extract: 'Approved $12,900', from: 'R5 Adjuster', to: 'R6 Contract signed', toN: 6, stages: 9, temp: 'Hot', recordCap: 'Claim worksheet', visual: 'parcel',
    kv: [['Measured scope', '$14,700'], ['Supplement', '$1,800'], ['Next', 'File supplement']], at: '8:01 AM',
    others: [['Keith Lawson', 'Adjuster Thursday'], ['Janet Kowalski', 'Inspection Saturday'], ['Curtis Bell', 'Retail repair']] },
  { industry: 'B2B sales · preview', contact: 'Greg Holt', initials: 'GH', title: 'Ironbridge Manufacturing', inbound: 'Tuesday at 2 works. Send an invite.',
    intent: 'Accepts meeting', extract: 'Sequence paused for account', from: 'O2 Engaged', to: 'O3 Discovery', toN: 3, stages: 7, temp: 'Warm', recordCap: 'Account', visual: 'account',
    kv: [['Contacts', '3 at account'], ['Fit score', '69'], ['Next', 'Discovery prep']], at: '7:58 AM',
    others: [['Rachel Kim', 'Requested security review'], ['Nadia Petrov', 'Redlines from legal'], ['Ines Duarte', 'Maybe Q3']] },
];

export default function HeroCommand() {
  const [n, setN] = useState(0);
  const [step, setStep] = useState(4); // 0 inbound → 1 classified → 2 stage → 3 record → 4 done
  const ref = useRef<HTMLDivElement>(null);
  const s = STORIES[n]!;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; }, { threshold: 0.2 });
    if (ref.current) io.observe(ref.current);
    let k = 4, story = 0;
    const id = window.setInterval(() => {
      if (!visible || document.hidden) return;
      k += 1;
      if (k > 9) { k = 0; story = (story + 1) % STORIES.length; setN(story); }
      setStep(Math.min(k, 4));
    }, 650);
    return () => { window.clearInterval(id); io.disconnect(); };
  }, []);

  const on = (i: number) => (step >= i ? ' is-on' : '');

  return (
    <div className="hc" ref={ref} aria-label="Illustration: an inbound message is classified, the record advances a stage, and its details update. Shown for real estate, home services, roofing, and B2B sales." role="img">
      <svg className="hc__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className={`hc__wire${on(2)}`} d="M49 30 C 55 30, 55 12, 60 12" />
        <path className={`hc__wire${on(3)}`} d="M49 42 C 55 42, 55 58, 60 58" />
      </svg>

      <div className="hc__card hc__inbox">
        <div className="hc__bar"><span className="hc__cap">Inbox · {s.industry}</span><span className="hc__live"><i /> Live</span></div>
        <div className={`hc__row hc__row--new${on(0)}`} key={`r${n}`}>
          <span className="hc__av">{s.initials}</span>
          <div className="hc__rowt"><b>{s.contact}</b><span>{s.title}</span></div>
          <span className="hc__t">{s.at}</span>
        </div>
        <div className="hc__thread">
          <div className={`hc__bubble${on(0)}`} key={`b${n}`}>{s.inbound}</div>
          <div className={`hc__intent${on(1)}`}>
            <span className="hc__tag">{s.intent}</span><span className="hc__ext">{s.extract}</span>
          </div>
        </div>
        {s.others.map(([x, note]) => (
          <div className="hc__row hc__row--dim" key={x}><span className="hc__av">{x.split(' ').map((p) => p[0]).join('')}</span><div className="hc__rowt"><b>{x}</b><span>{note}</span></div></div>
        ))}
      </div>

      <div className={`hc__card hc__stage${on(2)}`}>
        <div className="hc__bar"><span className="hc__cap">Pipeline</span><span className="hc__mono">{s.title}</span></div>
        <div className="hc__rail">
          {Array.from({ length: s.stages }, (_, i) => <span key={i} className={i + 1 < s.toN ? 'on' : i + 1 === s.toN ? (step >= 2 ? 'cur' : 'on') : ''} />)}
        </div>
        <div className="hc__move"><span>{s.from}</span><span className="hc__arrow">→</span><b>{s.to}</b></div>
      </div>

      <div className={`hc__card hc__prop${on(3)}`}>
        <div className="hc__bar"><span className="hc__cap">{s.recordCap}</span><span className="hc__chip">{s.temp}</span></div>
        <div className="hc__parcel" aria-hidden="true">
          {s.visual === 'parcel' ? (
            <svg viewBox="0 0 220 90" width="100%" height="100%">
              <path d="M0 64 C 50 56, 80 78, 130 66 S 190 54, 220 60" stroke="#1d2b3b" strokeWidth="9" fill="none" />
              <g stroke="rgb(255 255 255 / 0.1)" fill="none">
                <path d="M8 6h40v30H8zM54 6h36v30H54zM96 6h42v30H96zM144 6h34v30h-34zM184 6h30v30h-30z" />
                <path d="M8 40h52v14H8zM66 40h40v14H66zM150 40h64v12h-64z" />
              </g>
              <path d="M96 6h42v30H96z" fill="rgb(255 91 31 / 0.16)" stroke="#ff5b1f" strokeWidth="1.4" />
              <circle cx="117" cy="21" r="3" fill="#ff5b1f" />
            </svg>
          ) : (
            <svg viewBox="0 0 220 90" width="100%" height="100%">
              <g stroke="rgb(255 255 255 / 0.14)" strokeWidth="1"><path d="M110 22 L60 62 M110 22 L110 62 M110 22 L160 62" /></g>
              <rect x="86" y="10" width="48" height="22" rx="4" fill="rgb(255 91 31 / 0.16)" stroke="#ff5b1f" strokeWidth="1.4" />
              {[60, 110, 160].map((x, i) => <circle key={x} cx={x} cy={64} r={8} fill={i === 1 ? '#ff5b1f' : '#1d2b3b'} stroke="rgb(255 255 255 / 0.14)" />)}
            </svg>
          )}
        </div>
        <dl className="hc__kv">
          {s.kv.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
    </div>
  );
}
