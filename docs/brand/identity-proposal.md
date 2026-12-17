# Identity: the site uses the product's own mark

**Status: no new logo is introduced.** An earlier draft proposed an orange reticle mark. It has been withdrawn.

## What the site uses
- **Mark:** the L-mark from the production dashboard (`rei-automation`, branch `release/cloudflare-production`), sitting in the same glass tile the app uses. It is an L-shaped axis with a quarter arc and one cyan node. Paths: `M7 5.5v11.5h11` and `M11 9.2a6.3 6.3 0 0 1 5.9 5.9`, with a dot at (17.2, 6.8), r 1.5.
- **Wordmark:** "LeadCommand", one word, camel case, set in Instrument Sans.
- **Colour:** product cyan (`#38bdf8`, with `#7dd3fc` for text) on near-black (`#05080f`). This matches the dashboard, so the website and the product read as one brand.
- **Favicon and app tile:** the mark on `#0b111c` (`site/public/favicon.svg`).
- **Share image:** `site/public/og/default.png`, built from the real home screen.

Source files: `site/src/components/Logo.astro`, `site/public/favicon.svg`, `site/public/og/default.png`.

## Decisions still open
1. Whether a designer should refine the L-mark before a trademark filing. This is recommended, but it is not required for launch.
2. Confirm the wordmark spelling and casing: "LeadCommand".
