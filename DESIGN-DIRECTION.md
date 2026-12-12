# Homepage design direction: "From Daylight to Candlelight"

The homepage is one evening told in seven acts. Daylight leads; candlelight is the ending.

| Act | Section id | What happens |
| --- | --- | --- |
| I · Daydream | `#daydream` | Cotton-candy sky, iridescent balloons (tap to release, pointer parallax), "Freya" reflected in a giant pearl balloon |
| II · Scale | `#scale` | Oversized "Created with Intention." with balloons drifting across; a tiny figure lifted by an enormous balloon |
| III · Veil | `#veil` | Pinned; iridescent organza sweeps across and reveals the intro copy; sky turns golden, the crescent moon starts rising |
| Ribbon | `.ribbon` | The marquee, now a pearl ribbon whose speed follows scrolling |
| IV · Garden | `#garden` | Lilac dusk; florals sway in from the edges; three arched "doors" (corporate, realtor, private) and the services list |
| V · Candlelight | `#candlelight` | Night falls; the original hero photo with flickering flames and a candlelight cursor |
| VI · Table | `#table` | Real portfolio as place cards; heart or double-tap to save looks, which carry into the quote form |
| VII · Curtain | `#curtain` | Wine velvet curtains part to reveal the call to action |

## Rules
- Portfolio and place cards show only real Freya work. Generated art is used for sky, clouds, balloons, fabric and florals.
- All homepage copy still comes from `src/data/home.json` (editable in the CMS) and the services collection.
- Without JavaScript or with reduced motion turned on, every act shows a still background and full content.
- Files: `src/pages/index.astro`, `src/styles/dream.css`, `src/scripts/dream.ts`, art in `public/images/dream/` (regenerate with `python3 tools/dream-art/generate.py public/images/dream`).
- Saved looks live in the visitor's browser (`freya-saved-looks`) and are sent with the quote form as the `saved-looks` field.
- Sitewide theme accents are at the end of `src/styles/global.css`.
