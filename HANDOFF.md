# LeadCommand.ai: handoff

This repository holds the public marketing site for leadcommand.ai: a static Astro site served by an isolated Cloudflare Worker.

It contains no product code, customer data or internal operating material. The capability audit, the SaaS-readiness findings and the security findings went to the founder in a private brief, not into this repository.

## Completed

### Site
- **Stack.**
  - Astro 7, static output, TypeScript strict.
  - Served by the Worker `leadcommand-web` (`site/wrangler.jsonc`), with an `ASSETS` binding and the D1 binding `DB`.
  - No React.
- **Design.**
  - A dark system matched to the product: near-black surfaces, ink text and product cyan (`site/src/styles/tokens.css`).
  - Instrument Sans and IBM Plex Mono, self-hosted.
  - The mark is the product's own L-mark, so no new logo is introduced (`docs/brand/identity-proposal.md`).
- **Product imagery.** Every screen on the site is the real LeadCommand dashboard (see *How the product imagery is made* below).
  - 12 desktop stills (2880×1800) and 5 phone stills (1179×1977) in `site/src/assets/product/`, served as AVIF and WebP.
  - 4 film clips (inbox, pipeline, map, deal) in `site/public/media/`, as MP4 and WebM, each with a 960px variant and a poster.
- **Homepage** (`site/src/pages/index.astro`):
  - an art-directed hero: the desktop dashboard on large screens, the phone home screen on phones;
  - chaptered film;
  - two scroll stories that zoom the camera into the real inbox and deal screens;
  - pipeline, a bento of real crops, guardrails, mobile, industries, and access with plans.
- **Product tour** (`/tour`): the film, then 12 annotated chapters with numbered pins and legends, and a phone chapter.
- **Product, solution and industry pages** use annotated real screens. `/platform` covers architecture and mobile.
- **Motion.**
  - Reveals use IntersectionObserver.
  - Scroll-driven hero and phone animations fall back to load animations.
  - The film tabs advance on their own and respond to the keyboard.
  - All motion collapses under `prefers-reduced-motion`.
- **Conversion.** Every CTA resolves:
  - `/access` (founding access), `/contact` and `/walkthrough`;
  - the old `/demo` path redirects to `/walkthrough`.
  - Forms post to `/api/intake`, which uses a signed form token, a honeypot, a rate limit and server-side validation, and stores to D1.
- **Product specialist** (`/api/specialist`). It answers only from the verified knowledge base in `site/worker/knowledge.ts`.
  - The default mode is retrieval: no model calls and no cost.
  - LLM mode needs `SPECIALIST_MODE=llm` plus an `ANTHROPIC_API_KEY` secret.
- **Industries.** Industry configuration lives in `site/src/verticals/`. Each industry has one status:
  - **Available**: real estate acquisitions.
  - **Early access**: designed and opening to early-access teams; not in general availability.
  - **Roadmap**: not available today.

  The site never presents an early-access or roadmap industry as available.
- **Pricing.** Tiers come from one config, `site/src/config/plans.ts`. Nothing is unlimited: SMS segments and other metered items are allowances with overage.
  - `PRICING_STATUS = 'proposed'`, so the site says pricing is confirmed with each customer at onboarding. No binding price commitment is published.
  - Billing is not connected.
- **Quality.** Each was run against the current build.
  - `npm run check` (Astro and worker types): 0 errors.
  - Vitest: 48 passed.
  - Playwright: 62 passed. The suite covers axe accessibility on every key page, conversion paths, industries, product media, HTTP 206 byte ranges, the absence of draft or demo wording, the redirect, and mobile overflow.
- **Screenshots** of the current build are in `docs/screenshots/`.

### How the product imagery is made
The production dashboard ran locally, read-only and unmodified, against a stub that serves only synthetic data. Playwright captured it at fixed viewports.

- **Synthetic data.** All people, phone numbers (555-01xx), addresses, towns, title companies and buyers are invented. Map labels are stripped from the base tiles. Property imagery is a generated parcel plat: no photos, stock images or AI images.
- **Presentation layer**, injected at capture time:
  - hides internal-only chrome and navigation;
  - widens the sidebar so every label reads in full;
  - tidies a few operator-facing strings.
- **The product repository was not edited.** The capture scripts stay outside this repository because they reference product internals.
- **Re-capturing.** The founder brief lists the steps.
- **Known minor imperfections in the captures:**
  - one analytics tab label is clipped;
  - one calendar chip is truncated;
  - some closing-desk separators sit tight.

  These are best fixed in the product itself (see Next actions).

## Planned / not done

| Item | Status | Why |
|---|---|---|
| Staging deploy (`npm run deploy:staging`) | **Blocked** | The available Cloudflare token cannot write Workers. The staging D1 database `leadcommand-web-staging` already exists on the free tier. Deploying needs a token with Workers Scripts:Edit, or a local `wrangler login`. |
| Production domain (leadcommand.ai) | Not started | Needs founder approval. No DNS, routes or custom domains are configured, and nothing touches the existing production Workers. |
| Pricing approval | Founder decision | When approved, set `PRICING_STATUS = 'approved'` in `site/src/config/plans.ts`. |
| Billing (Stripe) | Not started | Needs founder approval. Nothing is activated. |
| Intake notifications | Not started | Intake is stored in D1 only. Add email or Slack notification once a destination is chosen. |
| LLM mode for the specialist | Off | Needs the founder to approve the spend and provide a key. |
| Legal review of the terms, privacy and acceptable-use pages | Needed | The current text is a working draft that needs counsel's review. |
| Multi-tenant product readiness | Product work | Tenant isolation, roles and per-customer communications are needed before any outside customer is onboarded. Details are in the private brief. |

## Next actions
1. **Security.** Act on the private brief's security section first. It is urgent and comes before any launch.
2. **Product fixes.** Fix in the product itself the wording and layout issues that the capture layer currently papers over: full sidebar labels, operator-facing strings and the minor clipping above. Then re-capture.
3. **Approvals.** Approve or adjust pricing and the founding offer, then flip `PRICING_STATUS`.
4. **Staging.** Provide a Workers-capable token, deploy staging on workers.dev and review it.
5. **Production.** Approve the domain cut-over for leadcommand.ai, a new route bound only to `leadcommand-web`.
6. **Operations.** Choose the intake notification destination, and decide on LLM mode for the specialist.

## Running costs (estimate)
- **Cloudflare Workers and static assets:** $0 on the free plan at launch traffic. Workers Paid is $5/month if traffic grows past the free limits.
- **D1:** $0 at intake volumes. Free-tier limits are far above expected use.
- **Specialist in retrieval mode:** $0.
- **Specialist in LLM mode (optional):** about $0.02 per answer, so about $20/month at 1,000 questions.
- **Media bandwidth:** served from Cloudflare with no egress charge.

## Working on the site
```
cd site
npm install
npm run check          # Astro and worker type checks
npm test               # unit tests
npx astro build        # builds dist/ (first image optimisation pass takes about 2 minutes)
npx wrangler dev       # serves dist/ via the Worker at http://127.0.0.1:8787
npm run test:e2e       # Playwright against the running Worker
```
To record the homepage screen video (desktop 1920×1200 or phone 1080 wide, about 87 seconds), run `node scripts/record-home-video.cjs desktop` or `mobile` while `wrangler dev` is running. It needs ffmpeg, and writes to `site/video-out/`.

Restart `wrangler dev` after every build: it does not pick up a rebuilt `dist/` reliably.
