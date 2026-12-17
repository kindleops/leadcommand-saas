/**
 * leadcommand.ai marketing-site worker.
 * Serves the static Astro build (ASSETS) and a small first-party API.
 * Fully isolated from the LeadCommand product: its own Worker, its own D1 database,
 * no bindings to production services, no access to operator data.
 */
import { securityHeaders, withHeaders } from './security';
import { validateIntake, isHoneypotTripped, issueFormToken, checkFormToken, hashIp } from './intake';
import { buildKb, answerDeterministic, type SpecialistAnswer } from './knowledge';
import { answerWithClaude } from './specialist-llm';

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  ENVIRONMENT?: string; // "staging" | "production"
  INTAKE_SIGNING_KEY?: string; // secret
  IP_SALT?: string; // secret
  SPECIALIST_MODE?: string; // "retrieval" (default) | "llm"
  ANTHROPIC_API_KEY?: string; // secret, only needed for SPECIALIST_MODE=llm
}

const MAX_BODY = 16 * 1024;
const INTAKE_LIMIT = { max: 5, windowMin: 10 };
const SPECIALIST_LIMIT = { max: 20, windowMin: 10 };
const kb = buildKb();

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try { return new URL(origin).host === new URL(req.url).host; } catch { return false; }
}

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > MAX_BODY) return null;
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; }
}

const clientIp = (req: Request) => req.headers.get('cf-connecting-ip') ?? '0.0.0.0';
const since = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

async function overLimit(db: D1Database, table: 'intake' | 'specialist_log', ipHash: string, lim: { max: number; windowMin: number }) {
  const row = await db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ip_hash = ?1 AND created_at > ?2`).bind(ipHash, since(lim.windowMin)).first<{ n: number }>();
  return (row?.n ?? 0) >= lim.max;
}

function secretsReady(env: Env): env is Env & { INTAKE_SIGNING_KEY: string; IP_SALT: string } {
  return Boolean(env.INTAKE_SIGNING_KEY && env.IP_SALT);
}

async function handleFormToken(env: Env): Promise<Response> {
  if (!secretsReady(env)) return json({ error: 'unavailable' }, 503);
  return json({ token: await issueFormToken(env.INTAKE_SIGNING_KEY) });
}

async function handleIntake(req: Request, env: Env): Promise<Response> {
  if (!sameOrigin(req)) return json({ error: 'forbidden' }, 403);
  if (!secretsReady(env)) return json({ error: 'unavailable' }, 503);
  const raw = await readJson(req);
  if (!raw) return json({ error: 'bad_request' }, 400);

  // Bots that fill the honeypot get a convincing success and nothing is stored.
  const fakeRef = () => 'LC-' + crypto.randomUUID().slice(0, 8).toUpperCase();
  if (isHoneypotTripped(raw)) return json({ ok: true, ref: fakeRef() });

  const tok = await checkFormToken(env.INTAKE_SIGNING_KEY, raw.token);
  if (tok === 'too_fast') return json({ ok: true, ref: fakeRef() });
  if (tok !== 'ok') return json({ error: 'token', detail: tok }, 400);

  const v = validateIntake(raw);
  if (!v.ok) return json({ ok: false, errors: v.errors }, 422);

  const ipHash = await hashIp(clientIp(req), env.IP_SALT);
  if (await overLimit(env.DB, 'intake', ipHash, INTAKE_LIMIT)) return json({ error: 'rate_limited' }, 429, { 'retry-after': '600' });

  const id = crypto.randomUUID();
  const ref = 'LC-' + id.slice(0, 8).toUpperCase();
  const i = v.value;
  await env.DB.prepare(
    `INSERT INTO intake (id, kind, name, email, company, role, team_size, monthly_volume, markets, current_stack, message, source_path, ip_hash, user_agent, industry)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)`,
  ).bind(id, i.kind, i.name, i.email, i.company ?? null, i.role ?? null, i.team_size ?? null, i.monthly_volume ?? null,
    i.markets ?? null, i.current_stack ?? null, i.message ?? null, i.source_path ?? null, ipHash,
    (req.headers.get('user-agent') ?? '').slice(0, 200), i.industry || null).run();
  return json({ ok: true, ref });
}

const EVENT_NAME = /^[a-z0-9_]{1,48}$/;
async function handleEvent(req: Request, env: Env): Promise<Response> {
  if (!sameOrigin(req)) return new Response(null, { status: 204 });
  if (req.headers.get('dnt') === '1' || req.headers.get('sec-gpc') === '1') return new Response(null, { status: 204 });
  const raw = await readJson(req);
  if (!raw || typeof raw.name !== 'string' || !EVENT_NAME.test(raw.name)) return new Response(null, { status: 204 });
  const path = typeof raw.path === 'string' ? raw.path.slice(0, 200) : '/';
  const ref = typeof raw.ref === 'string' ? raw.ref.replace(/[^a-z0-9.-]/gi, '').slice(0, 100) : null;
  const props = raw.props && typeof raw.props === 'object' ? JSON.stringify(raw.props).slice(0, 500) : null;
  await env.DB.prepare('INSERT INTO events (day, name, path, ref, props) VALUES (?1, ?2, ?3, ?4, ?5)')
    .bind(new Date().toISOString().slice(0, 10), raw.name, path, ref, props).run();
  return new Response(null, { status: 204 });
}

async function handleSpecialist(req: Request, env: Env): Promise<Response> {
  if (!sameOrigin(req)) return json({ error: 'forbidden' }, 403);
  if (!env.IP_SALT) return json({ error: 'unavailable' }, 503);
  const raw = await readJson(req);
  const question = typeof raw?.question === 'string' ? raw.question.trim().slice(0, 500) : '';
  if (question.length < 3) return json({ error: 'empty' }, 400);

  const ipHash = await hashIp(clientIp(req), env.IP_SALT);
  if (await overLimit(env.DB, 'specialist_log', ipHash, SPECIALIST_LIMIT)) return json({ error: 'rate_limited' }, 429, { 'retry-after': '600' });

  let result: SpecialistAnswer | null = null;
  if (env.SPECIALIST_MODE === 'llm' && env.ANTHROPIC_API_KEY) result = await answerWithClaude(kb, question, env.ANTHROPIC_API_KEY);
  result ??= answerDeterministic(kb, question);

  await env.DB.prepare('INSERT INTO specialist_log (question, matched, mode, grounded, ip_hash) VALUES (?1, ?2, ?3, ?4, ?5)')
    .bind(question, result.sources[0]?.title ?? null, result.mode, result.grounded ? 1 : 0, ipHash).run();
  return json(result);
}

function robots(env: Env, url: URL): Response {
  const body = env.ENVIRONMENT === 'production'
    ? `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /review/\nDisallow: /signin\n\nSitemap: ${url.origin}/sitemap-index.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

async function route(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  const { pathname } = url;
  const m = req.method;
  if (pathname === '/robots.txt') return robots(env, url);
  if (pathname.startsWith('/api/')) {
    try {
      if (pathname === '/api/form-token' && m === 'GET') return await handleFormToken(env);
      if (pathname === '/api/intake' && m === 'POST') return await handleIntake(req, env);
      if (pathname === '/api/event' && m === 'POST') return await handleEvent(req, env);
      if (pathname === '/api/specialist' && m === 'POST') return await handleSpecialist(req, env);
      return json({ error: 'not_found' }, 404);
    } catch (err) {
      console.error('api error', pathname, err instanceof Error ? err.message : 'unknown');
      return json({ error: 'server_error' }, 500);
    }
  }
  if (pathname.startsWith('/media/')) return media(req, env);
  return env.ASSETS.fetch(req);
}

/**
 * Product film files. Serves byte ranges (Safari will not play video without them) and caches for a day.
 * Files are small (under 2 MB), so slicing in the worker is cheap.
 */
async function media(req: Request, env: Env): Promise<Response> {
  const res = await env.ASSETS.fetch(req);
  if (res.status !== 200) return res;
  const headers = new Headers(res.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=86400');
  const range = req.headers.get('Range');
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || req.method !== 'GET') return new Response(res.body, { status: 200, headers });
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let start = m[1] ? Number(m[1]) : NaN;
  let end = m[2] ? Number(m[2]) : size - 1;
  if (Number.isNaN(start)) { start = Math.max(0, size - end); end = size - 1; } // suffix range: bytes=-N
  end = Math.min(end, size - 1);
  if (start > end || start >= size) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const res = await route(req, env);
    return withHeaders(res, securityHeaders(env));
  },
} satisfies ExportedHandler<Env>;
