# Public-Facing Boundaries — what the website may and may not expose

1. **AGNTEI stays private.** The website never mentions AGNTEI, autonomous workforces, agent orchestration, executive agent personas (the dashboard's CEO/COO/CFO/underwriter/dispo/title/compliance copilot personas), the acquisition-brain shadow system, or cross-company infrastructure.
2. **No proprietary methodology.**
   - Show *that* replies are classified and stages progress. Don't publish the intent ontology, rule thresholds (such as the 0.82 confidence gate), cadence matrices, offer math, minimum assignment fees, or strategy ladders.
   - The demos use simplified, synthetic logic.
3. **No operational data.**
   - All demo data is fictional: `site/src/data/demo.ts`, with 555-01xx phone numbers, invented names and streets, and a fictional "Demo market" with towns Eastbrook, Millbrook and Calder.
   - Nothing on the site is read from the product database. The site has no network path to Supabase, TextGrid, or `ops.leadcommand.ai`.
4. **No internal metrics.** No property counts, queue volumes, template counts, sender-number counts, reply rates, or revenue drawn from real operations.
5. **No internal hostnames or APIs.**
   - The site never links to `ops.leadcommand.ai`. "Sign in" explains account issuance instead.
   - No API routes, Supabase project refs, or provider account identifiers appear.
6. **Isolated infrastructure.**
   - The site runs as its own Worker (`leadcommand-web-staging`) with its own D1 database (`leadcommand-web`). It shares no bindings, secrets, or database with `lead-command-production`.
7. **Demos have no side effects.**
   - Every demo runs in client memory.
   - "Send", "launch", and "move" actions only change local state, and they say so in their confirmation copy.
