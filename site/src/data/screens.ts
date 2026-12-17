import type { ImageMetadata } from 'astro';
import manifest from './screens.manifest.json';
import type { ModuleKey } from './modules';

/**
 * Product imagery registry. Every image is a capture of the real LeadCommand application,
 * rendered against a sample workspace (no customer data). Regions are measured from the live page,
 * in percent of the image, and drive the zoom stories and crops.
 */
export type Region = { id: string; label: string; x: number; y: number; w: number; h: number };
export type Screen = { key: string; src: ImageMetadata; alt: string; regions: Region[]; width: number; height: number };

const desktopFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/product/desktop/*.webp', { eager: true });
const mobileFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/product/mobile/*.webp', { eager: true });

const ALT: Record<string, string> = {
  'desktop/home': 'LeadCommand home: the morning brief, decisions that need a person, seller replies by market, pipeline value and campaign activity.',
  'desktop/inbox': 'LeadCommand inbox: seller replies sorted by priority beside the full conversation with Marcus Webb about 1418 Larkspur Ln.',
  'desktop/pipeline': 'LeadCommand pipeline: 34 live deals flowing through the ten acquisition stages, with movement and who holds the next move.',
  'desktop/pipeline-deal': 'LeadCommand pipeline with the deal inspector open on 1418 Larkspur Ln: next action, ask, value and engine offer.',
  'desktop/deal': 'LeadCommand Deal Intelligence for 1418 Larkspur Ln: engine value of $268,000, supported range, valuation spectrum and offer band.',
  'desktop/comps': 'LeadCommand Comp Intelligence: the subject property on a comp map with distance rings and weighted valuation comps.',
  'desktop/map': 'LeadCommand map: every property colored by acquisition stage, with the property card for 1418 Larkspur Ln.',
  'desktop/campaigns': 'LeadCommand Campaign Command: a live campaign with delivery health, the audience-to-opportunity funnel and send gates.',
  'desktop/analytics': 'LeadCommand analytics: daily reply rate with a confidence band, compared against the previous period.',
  'desktop/workflow': 'LeadCommand Workflow Studio: the seller reply workflow with contact checks, approval holds and opt-out handling.',
  'desktop/calendar': 'LeadCommand calendar: campaign send windows, seller actions, workflows, deals and closings on one clock.',
  'desktop/closing': 'LeadCommand Closing Desk: every closing by urgency, the next closing and who has the ball.',
  'mobile/home': 'LeadCommand on iPhone: the morning greeting, replies waiting and automation sent today.',
  'mobile/inbox': 'LeadCommand on iPhone: the conversation with Marcus Webb and the reply composer.',
  'mobile/pipeline': 'LeadCommand on iPhone: 34 live deals by stage and whose move it is.',
  'mobile/deal': 'LeadCommand on iPhone: Deal Intelligence for 1418 Larkspur Ln with an engine value of $268,000.',
  'mobile/map': 'LeadCommand on iPhone: the acquisition map with stage-colored properties.',
};

type ManifestEntry = { width: number; height: number; regions: Region[] };
const m = manifest as unknown as Record<'desktop' | 'mobile', Record<string, ManifestEntry>>;

function build(kind: 'desktop' | 'mobile', files: Record<string, { default: ImageMetadata }>) {
  const out: Record<string, Screen> = {};
  for (const [path, mod] of Object.entries(files)) {
    const name = path.split('/').pop()!.replace('.webp', '');
    const key = `${kind}/${name}`;
    const meta = m[kind][name];
    out[name] = { key, src: mod.default, alt: ALT[key] ?? 'LeadCommand product screen', regions: meta?.regions ?? [], width: mod.default.width, height: mod.default.height };
  }
  return out;
}

export const DESKTOP = build('desktop', desktopFiles);
export const MOBILE = build('mobile', mobileFiles);

export function screen(key: string): Screen {
  const [kind, name] = key.split('/') as ['desktop' | 'mobile', string];
  const s = (kind === 'mobile' ? MOBILE : DESKTOP)[name];
  if (!s) throw new Error(`Unknown screen: ${key}`);
  return s;
}

export function region(key: string, id: string): Region {
  const r = screen(key).regions.find((x) => x.id === id);
  if (!r) throw new Error(`Unknown region ${id} on ${key}`);
  return r;
}

/**
 * Camera framing for a region: returns scale and translate (percent of the image box)
 * that bring the region to the center of a frame with the image's own aspect ratio,
 * without exposing the image edges. `pad` leaves breathing room around the region.
 */
export function frame(r: Pick<Region, 'x' | 'y' | 'w' | 'h'>, opts: { pad?: number; max?: number } = {}) {
  const pad = opts.pad ?? 1.18;
  const max = opts.max ?? 2.6;
  const s = Math.max(1, Math.min(max, 100 / (r.w * pad), 100 / (r.h * pad)));
  const clamp = (t: number) => Math.min(0, Math.max(100 - 100 * s, t));
  const tx = clamp(50 - (r.x + r.w / 2) * s);
  const ty = clamp(50 - (r.y + r.h / 2) * s);
  return { s: +s.toFixed(4), tx: +tx.toFixed(3), ty: +ty.toFixed(3) };
}

/** Video chapters for the product film. Files live in /public/media. */
export const FILM = [
  { id: 'inbox', title: 'Inbox', line: 'A seller names a price. The reply is drafted with the numbers in hand.', poster: '/media/inbox-poster.jpg' },
  { id: 'pipeline', title: 'Pipeline', line: 'Every live deal in one river, and exactly who holds the next move.', poster: '/media/pipeline-poster.jpg' },
  { id: 'map', title: 'Map', line: 'From the whole market to one parcel, without leaving the record.', poster: '/media/map-poster.jpg' },
  { id: 'deal', title: 'Deal Intelligence', line: 'An offer you can defend: value, evidence, and the band you can pay.', poster: '/media/deal-poster.jpg' },
] as const;

/**
 * Static crop of a region into a frame of any aspect ratio (width / height).
 * Returns the image's width (percent of the frame width) and offsets (left as percent of frame width,
 * top as percent of frame height) so the region sits centered and the frame is always covered.
 */
export function crop(r: Pick<Region, 'x' | 'y' | 'w' | 'h'>, frameAspect: number, imageAspect: number, opts: { pad?: number; max?: number } = {}) {
  const pad = opts.pad ?? 1.12;
  const rx = r.x / 100, ry = r.y / 100, rw = r.w / 100, rh = r.h / 100;
  const cover = Math.max(1, imageAspect / frameAspect);
  const fit = Math.min(1 / (rw * pad), imageAspect / (frameAspect * rh * pad));
  const S = Math.max(cover, Math.min(fit, cover * (opts.max ?? 2.6)));
  const H = 1 / frameAspect;               // frame height in frame-width units
  const imgH = S / imageAspect;
  const L = Math.min(0, Math.max(1 - S, 0.5 - (rx + rw / 2) * S));
  const T = Math.min(0, Math.max(H - imgH, H / 2 - (ry + rh / 2) * imgH));
  return { width: +(S * 100).toFixed(3), left: +(L * 100).toFixed(3), top: +((T / H) * 100).toFixed(3) };
}

/** Product areas and the real screens that show them. */
export const MODULE_SCREENS: Record<ModuleKey, string[]> = {
  command: ['desktop/home', 'desktop/calendar'],
  inbox: ['desktop/inbox'],
  pipeline: ['desktop/pipeline', 'desktop/pipeline-deal'],
  campaigns: ['desktop/campaigns'],
  map: ['desktop/deal', 'desktop/map', 'desktop/comps'],
  automation: ['desktop/workflow', 'desktop/closing'],
  analytics: ['desktop/analytics'],
};
