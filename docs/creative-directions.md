# Creative directions

Three directions were explored against the brief. The live review board is at `/review/directions`
(noindex, excluded from the sitemap). A screenshot is in `screenshots/`.

| | 01 Precision enterprise technology | 02 Cinematic operational intelligence | 03 Modern premium real estate OS |
|---|---|---|---|
| Idea | Serious infrastructure: exact grids, monochrome plus one signal colour, numbers in mono | A dark command surface; the market and the conversations visibly live | Editorial and warm: parcels, addresses, the people behind them |
| Reference quality | Linear, Stripe, Ramp | Palantir, Apple product films | Attio, architecture and property publications |
| Strength | Credible to larger teams; ages well | Memorable; shows the system working | Native to real estate, not generic SaaS |
| Risk | Can feel cold | Heavy pages; drifts toward "futuristic dashboard" | Under-sells the automation depth; leans on imagery |

## Selected: a synthesis of 01 + 02, with 03's warmth

- **Two surfaces.** *Paper* `#f5f4f0` carries the narrative. *Instrument* `#0b0d10` appears wherever
  the product itself is on screen, so the dark band always means "this is the real product model".
- **One signal colour.** Command orange `#ff5b1f` on dark; `#b5380a` for text on paper (≥ 4.98:1).
- **Type.** Instrument Sans (variable) for everything; IBM Plex Mono for labels, data, and stage codes.
  Plex Mono is already used inside the product. Both are OFL and self-hosted.
- **Structure over decoration.** Hairline rules, numbered sections, editorial tables, two-column
  section heads. No gradients, glows, orbs, glassmorphism, robots, stock photos, or fake terminals.
- **Motion with purpose.** The hero shows a single reply moving through classification, stage, and
  property record. Animation runs only when visible and is fully disabled under `prefers-reduced-motion`.
- **Data colour.** Charts and the map use three categorical slots validated for colour-vision
  deficiency on the instrument surface: `#338ced`, `#e76624`, `#00a888`.

## Mobile
Mobile layouts were designed separately, not shrunk. The product demo uses horizontal module tabs
and master/detail views, the hero cards stack, and the header becomes a full-height sheet.
