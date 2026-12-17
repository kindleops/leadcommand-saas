import { useId, useState } from 'react';

/** Single-series line chart with crosshair + tooltip (hover and keyboard). One axis, recessive grid. */
export function LineChart({ labels, values, name, format = (v) => v.toLocaleString(), height = 180 }:
  { labels: string[]; values: number[]; name: string; format?: (v: number) => string; height?: number }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const W = 600, H = height, padL = 44, padR = 12, padT = 14, padB = 24;
  const max = Math.max(...values) * 1.1 || 1;
  const nice = Math.pow(10, Math.floor(Math.log10(max)));
  const top = Math.ceil(max / nice) * nice;
  const ticks = [0, top / 2, top];
  const x = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, values.length - 1);
  const y = (v: number) => padT + (1 - v / top) * (H - padT - padB);
  const path = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${path} L${x(values.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const last = values.length - 1;
  const h = hover ?? last;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - padL) / (W - padL - padR)) * last);
    setHover(Math.max(0, Math.min(last, i)));
  };

  return (
    <figure className="ix-chart" style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby={`${id}-t`} tabIndex={0}
        onPointerMove={onMove} onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setHover(Math.max(0, h - 1));
          if (e.key === 'ArrowRight') setHover(Math.min(last, h + 1));
        }}
        style={{ display: 'block', touchAction: 'pan-y' }}>
        <title id={`${id}-t`}>{`${name}: ${labels.map((l, i) => `${l} ${format(values[i]!)}`).join(', ')}`}</title>
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--s2)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--s2)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="rgb(255 255 255 / 0.06)" />
            <text x={padL - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10" fill="var(--inst-muted)" fontFamily="var(--font-mono)">{format(t)}</text>
          </g>
        ))}
        {labels.map((l, i) => (
          <text key={l + i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="var(--inst-faint)" fontFamily="var(--font-mono)">{l}</text>
        ))}
        <path d={area} fill={`url(#${id}-g)`} />
        <path d={path} fill="none" stroke="var(--s2)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <line x1={x(h)} x2={x(h)} y1={padT} y2={y(0)} stroke="rgb(255 255 255 / 0.22)" strokeDasharray="2 3" />
        <circle cx={x(h)} cy={y(values[h]!)} r="4.5" fill="var(--s2)" stroke="var(--inst-1)" strokeWidth="2" />
      </svg>
      <figcaption className="ix-chart__tip" aria-live="polite">
        <strong>{format(values[h]!)}</strong> <span className="ix-muted">{name} · {labels[h]}</span>
      </figcaption>
    </figure>
  );
}
