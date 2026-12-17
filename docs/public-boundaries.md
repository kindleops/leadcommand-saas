# Public boundaries for leadcommand.ai

Rules for anything published on the marketing site or committed to this repository.
**This repository is public.** Treat every file in it as published.

1. **Proprietary systems stay private.** The site never describes internal orchestration,
   internal agents or personas, internal operating procedures, or unreleased systems.
2. **Show outcomes, not methodology.** Say *that* replies are classified and stages progress.
   Never publish classifier rules, thresholds, scoring weights, offer formulas, or operating playbooks.
3. **Synthetic data only.** Demos use fictional people, fictional towns, and non-dialable `(555)`
   numbers. Nothing on the site reads from the product database; the site has no network path to
   product systems.
4. **No internal metrics.** No volumes, counts, rates, revenue, or customer numbers drawn from the
   live operation.
5. **No internal hostnames, APIs, or infrastructure details.** "Sign in" explains account issuance
   instead of linking to the product.
6. **Isolated infrastructure.** The site runs as its own Worker with its own D1 database. It never
   binds to production Workers, databases, secrets, or providers.
7. **Demos have no side effects.** Nothing a visitor does in a demo sends, writes, or calls out.
8. **Claims come from the registry.** Product copy and the specialist read only
   `site/src/config/capabilities.ts` (production and rolling-out entries) and `site/src/config/plans.ts`.
9. **Confidential documents live outside this repository.** The internal capability inventory,
   readiness audit, cost model, and security findings are delivered privately to the founder.
