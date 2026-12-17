/** Validation and abuse controls for marketing-site intake forms. Pure functions — unit tested. */
export type IntakeKind = 'access' | 'demo' | 'contact' | 'enterprise';
export const INTAKE_KINDS: readonly IntakeKind[] = ['access', 'demo', 'contact', 'enterprise'];

export interface IntakeInput {
  kind: IntakeKind;
  name: string;
  email: string;
  company?: string;
  role?: string;
  industry?: string;
  team_size?: string;
  monthly_volume?: string;
  markets?: string;
  current_stack?: string;
  message?: string;
  source_path?: string;
}

const LIMITS: Record<keyof Omit<IntakeInput, 'kind'>, number> = {
  name: 120, email: 254, company: 160, role: 80, industry: 40, team_size: 40, monthly_volume: 40,
  markets: 300, current_stack: 400, message: 4000, source_path: 200,
};

/** Vertical ids from the site's vertical registry, plus 'other'. Kept in sync by a unit test. */
export const INDUSTRY_OPTIONS = [
  'real-estate', 'home-services', 'roofing', 'solar', 'b2b-sales', 'marketing-agencies', 'automotive',
  'mortgage', 'insurance', 'recruiting', 'professional-services', 'other',
] as const;

const OPTIONS: Partial<Record<keyof IntakeInput, readonly string[]>> = {
  industry: INDUSTRY_OPTIONS,
  team_size: ['Just me', '2–5', '6–15', '16–50', '50+'],
  monthly_volume: ['Under 5,000', '5,000–25,000', '25,000–100,000', '100,000+', 'Not sure yet'],
};

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

export type ValidationResult = { ok: true; value: IntakeInput } | { ok: false; errors: Record<string, string> };

function clean(v: unknown): string {
  if (typeof v !== 'string') return '';
  // strip control characters, collapse whitespace edges
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function validateIntake(raw: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string> = {};
  const kind = clean(raw.kind) as IntakeKind;
  if (!INTAKE_KINDS.includes(kind)) errors.kind = 'Unknown form.';

  const value: IntakeInput = { kind, name: '', email: '' };
  for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    const v = clean(raw[key]);
    if (v.length > LIMITS[key]) errors[key] = `Keep this under ${LIMITS[key]} characters.`;
    const opts = OPTIONS[key];
    if (v && opts && !opts.includes(v)) errors[key] = 'Choose one of the listed options.';
    (value as unknown as Record<string, string>)[key] = v;
  }
  if (value.name.length < 2) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(value.email)) errors.email = 'Enter a valid work email.';
  if ((kind === 'contact' || kind === 'enterprise') && value.message!.length < 10) errors.message = 'Tell us a little more.';
  if (kind === 'access' && !value.company) errors.company = 'Enter your company.';
  if (/https?:\/\/\S+.*https?:\/\/\S+.*https?:\/\/\S+/is.test(value.message ?? '')) errors.message = 'Please remove links from your message.';

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

/** Honeypot: hidden field that humans never fill. */
export function isHoneypotTripped(raw: Record<string, unknown>): boolean {
  return clean(raw.website).length > 0;
}

/* ---------- signed form tokens (minimum fill time + freshness) ---------- */
const enc = new TextEncoder();
async function hmac(key: string, data: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export async function issueFormToken(secret: string, now = Date.now()): Promise<string> {
  const ts = String(now);
  return `${ts}.${await hmac(secret, `form:${ts}`)}`;
}

export type TokenCheck = 'ok' | 'invalid' | 'too_fast' | 'expired';
export async function checkFormToken(secret: string, token: unknown, now = Date.now(), minMs = 2500, maxMs = 2 * 60 * 60 * 1000): Promise<TokenCheck> {
  if (typeof token !== 'string' || !token.includes('.')) return 'invalid';
  const [ts, sig] = token.split('.', 2);
  if (!/^\d{12,14}$/.test(ts!)) return 'invalid';
  const expected = await hmac(secret, `form:${ts}`);
  if (expected.length !== sig!.length) return 'invalid';
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig!.charCodeAt(i);
  if (diff !== 0) return 'invalid';
  const age = now - Number(ts);
  if (age < minMs) return 'too_fast';
  if (age > maxMs) return 'expired';
  return 'ok';
}

export async function hashIp(ip: string, salt: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(`${salt}:${ip}`));
  return Array.from(new Uint8Array(d).slice(0, 16)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
