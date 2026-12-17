// Screen video of the homepage. Run against a local 'wrangler dev' on :8787:
//   node scripts/record-home-video.cjs desktop|mobile [test]   (needs ffmpeg; output in video-out/)
// Records slowed via CDP (Animation.setPlaybackRate, video.playbackRate, stretched scripted motion),
// then restores true timing from compositor timestamps and encodes 30 fps H.264.
const { chromium, devices } = require('playwright')
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process')
const MODE = process.argv[2] || 'desktop'; const TEST = process.argv[3] === 'test'
const S = +(process.env.SLOW || 3)
const OUT = process.env.OUT || path.resolve('video-out'); fs.mkdirSync(OUT, { recursive: true })
const URL = 'http://127.0.0.1:8787/'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const hold = (s) => sleep(s * 1000 * S)

;(async () => {
  const b = await chromium.launch()
  const ctxOpts = MODE === 'mobile'
    ? { ...devices['iPhone 15 Pro'] }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: +(process.env.DSF || 1.3334) }
  const ctx = await b.newContext({ ...ctxOpts, reducedMotion: 'no-preference', colorScheme: 'dark' })
  const p = await ctx.newPage()
  const vw = ctxOpts.viewport.width, vh = ctxOpts.viewport.height, dsf = ctxOpts.deviceScaleFactor
  await p.addInitScript((S) => {
    const slow = (v) => { v.defaultPlaybackRate = 1 / S; v.playbackRate = 1 / S }
    document.addEventListener('play', (e) => { if (e.target instanceof HTMLVideoElement) slow(e.target) }, true)
    document.addEventListener('loadedmetadata', (e) => { if (e.target instanceof HTMLVideoElement) slow(e.target) }, true)
    window.__glide = (to, dur) => new Promise((res) => {
      const from = scrollY, t0 = performance.now()
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
      const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); scrollTo(0, from + (to - from) * ease(k)); k < 1 ? requestAnimationFrame(step) : res() }
      requestAnimationFrame(step)
    })
    window.__top = (sel, off) => { const el = document.querySelector(sel); return el.getBoundingClientRect().top + scrollY - off }
  }, S)
  await p.goto('data:text/html,<body style="margin:0;background:%2305080f"></body>')

  const cdp = await ctx.newCDPSession(p)
  const frames = []
  cdp.on('Page.screencastFrame', (f) => { frames.push({ data: f.data, ts: f.metadata.timestamp }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
  await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / S })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 93, maxWidth: Math.round(vw * dsf), maxHeight: Math.round(vh * dsf), everyNthFrame: 1 })
  const t0 = Date.now() / 1000
  await p.goto(URL, { waitUntil: 'load' })
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / S })
  const glide = (to, s) => p.evaluate(([to, ms]) => window.__glide(to, ms), [to, s * 1000 * S])
  const top = (sel, off = 72) => p.evaluate(([sel, off]) => window.__top(sel, off), [sel, off])
  const mobile = MODE === 'mobile'
  // desktop: centre each step; phone: put the step's heading just under the sticky screen
  const steps = (sel) => p.evaluate(([sel, m]) => Array.from(document.querySelectorAll(sel + ' .story__step')).map((el) => el.getBoundingClientRect().top + scrollY - (m ? innerHeight * 0.56 : innerHeight / 2 - el.offsetHeight / 2)), [sel, mobile])

  await hold(3.2)
  if (!TEST) {
    // hero dashboard settles as it scrolls in
    await glide(await top('.hero__stage', mobile ? 120 : 96), 3); await hold(2.2)
    // film
    await glide(await top('[aria-labelledby=film-h]', mobile ? 56 : 40), 2.4)
    await hold(10.5)
    // stories
    for (const h of ['inbox-h', 'deal-h']) {
      await glide(await top(`[aria-labelledby=${h}]`, 40), 1.8)
      await hold(1.6)
      for (const y of await steps(`[aria-labelledby=${h}]`)) { await glide(y, 1.5); await hold(1.9) }
    }
    // pipeline, bento, guardrails, mobile, industries, access
    for (const [h, dwell] of [['pipe-h', 2.6], ['plat-h', 2.2]]) { await glide(await top(`[aria-labelledby=${h}]`), 2); await hold(dwell) }
    // walk down through the bento
    const bentoEnd = await top('[aria-labelledby=guard-h]', vh * 1.0)
    await glide(bentoEnd, 3.2); await hold(1.6)
    await glide(await top('[aria-labelledby=guard-h]'), 2); await hold(2.6)
    const mob = await top('[aria-labelledby=mob-h]')
    await glide(mob - vh * 0.35, 1.8); await glide(mob + vh * 0.15, 3.2); await hold(1.6)
    await glide(await top('[aria-labelledby=ind-h]'), 2); await hold(2.4)
    await glide(await top('[aria-labelledby=access-h]'), 2); await hold(3)
  }
  const t1 = Date.now() / 1000
  await cdp.send('Page.stopScreencast'); await sleep(300); await b.close()

  // encode with true timing
  const fr = frames.map((f) => ({ ...f, ts: f.ts / S })).filter((f) => f.ts >= t0 / S - 0.2)
  const span = fr[fr.length - 1].ts - fr[0].ts
  console.log(`${fr.length} frames over ${span.toFixed(1)}s of video -> ${(fr.length / span).toFixed(1)} fps captured`)
  const dir = path.join(OUT, 'frames-' + MODE); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir)
  const lines = []
  fr.forEach((f, i) => {
    const file = path.join(dir, String(i).padStart(5, '0') + '.jpg'); fs.writeFileSync(file, Buffer.from(f.data, 'base64'))
    const next = i + 1 < fr.length ? fr[i + 1].ts : Math.max(f.ts + 1 / 30, t1 / S)
    lines.push(`file '${file}'`, `duration ${Math.max(0.001, next - f.ts).toFixed(4)}`)
  })
  lines.push(`file '${path.join(dir, String(fr.length - 1).padStart(5, '0') + '.jpg')}'`)
  fs.writeFileSync(path.join(dir, 'list.txt'), lines.join('\n'))
  const out = path.join(OUT, `leadcommand-home-${MODE}${TEST ? '-test' : ''}.mp4`)
  const w = MODE === 'mobile' ? 1080 : 1920
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'),
    '-vf', `fps=30,scale=${w}:-2:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-profile:v', 'high', '-movflags', '+faststart', '-an', out], { stdio: 'inherit' })
  console.log(out, (fs.statSync(out).size / 1e6).toFixed(1) + 'MB')
})()
