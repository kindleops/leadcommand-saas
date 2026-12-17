# Vertical configuration

LeadCommand is one platform with a configuration per industry. This document describes the configuration model the marketing site already uses, and how the product adopts it. It's written to be public: it contains no internal system names, paths or credentials.

## Status vocabulary

Every industry has exactly one status. The site, the demo, the AI specialist and the intake form all read it from the same registry, so a claim can't drift.

| Status | Meaning | What the site may say |
|---|---|---|
| `available` | Verified in production use and open to founding customers | "Available", "in production use today" |
| `preview` | Configuration designed and published for feedback; explorable in the demo | "Preview", "not yet available for production use" |
| `planned` | On the roadmap, with a draft configuration | "Planned", "not available today" |

Today only **real estate** is `available`. Home services, roofing, solar and B2B sales are `preview`. Marketing agencies, automotive, mortgage, insurance, recruiting and professional services are `planned`. Enterprise is a deployment model across industries, not a vertical.

An industry moves to `available` only when all of these are true:
1. Its pipeline, fields and templates run in a production workspace.
2. Its required universal capabilities are no longer `planned`. For every industry except real estate, that means per-workspace pipelines and custom fields at minimum.
3. A paying or founding customer has used it.

## What a configuration defines

Source: `site/src/verticals/schema.ts` (`VerticalConfig`).

| Part | Purpose |
|---|---|
| Terminology | What a contact, record, deal, pipeline and map are called. The map label is `null` for industries without a geographic view. |
| Stages | Ordered pipeline stages. Each one maps to one of four universal phases: Engage, Qualify, Commit, Deliver. Reporting, map colours and automation guards use the phase. |
| Record types | Exactly one primary record moves through the pipeline (property, job, project, opportunity). Other record types connect to it. |
| Fields | Typed fields per record type. A field can belong to an industry module, and then it only appears when that module is enabled. |
| Modules | The core modules every configuration includes, plus optional industry modules (for example, property intelligence). |
| Automations | Trigger, conditions and actions, with an optional human-review flag. Opt-out handling and quiet hours are required in every configuration. |
| Templates | Starter messages tied to a stage and channel, with industry variables. |
| Widgets and reports | Dashboard metrics and report definitions. |
| Integrations | Each one is marked `available`, `rollout` or `needed`. |
| Onboarding | The ordered first steps for a new workspace. |
| Differences and compliance | Plain-language notes on what actually changes, and the industry's regulatory considerations. |

`validateVertical()` enforces the structural rules, and a unit test runs it on every configuration:
- Stages: unique codes, at least four stages, all four phases present, phases never go backwards, and at least one terminal stage.
- Record types: exactly one primary.
- Fields: unique keys, select fields have options, and a field's module is enabled.
- All core modules are present.
- Templates and automations reference real stages.
- An opt-out automation exists.
- Geographic modules have a map label.
- An onboarding path exists.

## How the product adopts it

The production application currently hard-codes the real estate model. Adoption is incremental. Real estate keeps working unchanged at every step, because each step starts with real estate as the preset.

1. **Workspaces.** Add a workspace (tenant) boundary and scope every record, campaign, sender and credential to it. This is a precondition for any commercial customer, in any industry.
2. **Per-workspace feature flags.** Move from global flags to flags per workspace, so modules can be switched on per customer.
3. **Pipeline definitions.** Store stage definitions per workspace in a pipeline-definition table, with phase mapping. Seed it with the real estate lifecycle. Replace hard-coded stage checks with phase checks.
4. **Field definitions.** Add a field-definition table plus a JSON column on each record type for configured fields. Static field catalogues become the real estate preset.
5. **Terminology map.** Resolve UI labels and template variables through the workspace's terminology instead of literals.
6. **Intent packs.** Package reply-classification intents per vertical. The current set becomes the real estate pack. Universal intents (opt-out, wrong number, not interested, call me) are shared.
7. **Automation node packs.** Keep the generic workflow engine, and group industry-specific nodes into packs that load with the vertical.
8. **Configuration loader.** Load a `VerticalConfig` into a new workspace during onboarding, then let the customer adjust within the validated rules.

## Rollout order

The order is based on demand, how much of the existing platform an industry can reuse, engineering effort and revenue:

- **Wave 1: high overlap with property intelligence and SMS.** Roofing, solar and home services. Real-estate-adjacent extensions (land and note investing, property management) reuse almost everything.
- **Wave 2: needs email-first outreach and account records.** B2B sales and marketing agencies. Agencies also need client workspaces.
- **Wave 3: compliance-heavy.** Mortgage and insurance. These follow a dedicated compliance review.

## Adding a vertical to the site

1. Add a configuration under `site/src/verticals/configs/` and register it in `site/src/verticals/index.ts`.
2. Add page copy to `INDUSTRY_COPY`. Its claims must match the status.
3. Add the id to `INDUSTRY_OPTIONS` in `site/worker/intake.ts`. A unit test fails until you do.
4. Optionally, add a synthetic demo dataset under `site/src/demos/data/` and its id to `DEMO_VERTICALS`. Demo data uses 555 phone numbers and example.com addresses only, and must include an opted-out record and a guarded scenario. Unit tests check this.
5. Run `npm test` and `npm run check`.
