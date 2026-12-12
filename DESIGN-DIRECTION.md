# Homepage design direction: "From Daylight to Candlelight"

The homepage is one evening told in seven acts. Daylight leads; candlelight is the ending.

| Act | Section id | What happens |
| --- | --- | --- |
| I · Daydream | `#daydream` | Photoreal cotton-candy sky and cloud bank; translucent, pearl and chrome balloons (tap to release, pointer parallax) placed clear of the branding |
| II · Scale | `#scale` | Oversized "Created with Intention." with balloons drifting through the letters; the sky warms to peach and champagne |
| III · Veil | `#veil` | Pinned; real silk organza sweeps across and reveals the intro copy |
| Ribbon | `.ribbon` | The marquee, borderless, faded at both ends; its speed follows scrolling |
| IV · Garden | `#garden` | Dusty rose; real baby's breath, sweet pea, eucalyptus and ivy sway in a breeze; three arched "doors" and the services list; the evening greenery and candle glow fade in beneath |
| V · Candlelight | `#candlelight` | Warm darkness; the original hero photo brightens as you arrive, with flickering flames and the candlelight cursor |
| VI · Table | `#table` | Real portfolio as place cards; heart or double-tap to save looks, which carry into the quote form |
| VII · Curtain | `#curtain` | Wine velvet curtains part to reveal the call to action |

## Rules
- Portfolio and place cards show only real Freya work. Generated art (made in Canva) is used for sky, clouds, balloons, fabric, florals and the evening backdrop; it never stands in for a Freya installation.
- Palette: blue sky, cotton-candy pink, pearl, peach and champagne, dusty rose, warm espresso darkness, amber. No purple backgrounds, no moon or stars.
- All homepage copy still comes from `src/data/home.json` (editable in the CMS) and the services collection.
- Without JavaScript or with reduced motion turned on, every act shows a still background and full content.
- Files: `src/pages/index.astro`, `src/styles/dream.css`, `src/scripts/dream.ts`, art in `public/images/dream/` (cut out and compressed from the Canva exports with `python3 tools/dream-art/cutouts.py SOURCE_DIR public/images/dream`).
- Saved looks live in the visitor's browser (`freya-saved-looks`) and are sent with the quote form as the `saved-looks` field.
- Sitewide theme accents are at the end of `src/styles/global.css`.

## Refinements (Dec 12, round 3)
- Moving balloons are kept 24px clear of every word and control by `keepClear()` in `src/scripts/dream.ts` (checked every frame); a pointer touch nudges a balloon, which drifts back.
- The HOME offer is a compact pill in the opening (auto-hides after the promo deadline); the preview-only staging note floats bottom-left.
- Skip intro lives in the header on the homepage. The header turns translucent espresso with ivory lettering once the evening begins.
- Veil: woven organza with a frayed hem passes behind the text; the pinned scroll is about half as long.
- Garden: blush roses anchored off the edges; dusty rose deepens to green-black before the compact service links.
- Candlelight: quote stands alone; subtle independent flames with glass reflections; a slow wandering glow on touch devices.
- Portfolio: arrows on desktop, click a side card to centre it, keyboard arrows; saved-looks bar sits beside View Full Portfolio.

## Supplied artwork (Dec 12, round 4)
- Valerie supplied the fabric, florals and curtains; `tools/dream-art/supplied.py` trims them, removes the faint studio haze and compresses them. Do not regenerate these with AI.
- Veil: one champagne chiffon behind all text, soft gradient masks on every edge, slow drift.
- Garden: dark Baccara roses upper left (sized at runtime by `fitBlooms()` to stay 24px off the heading's real lines), pink ranunculus lower right in the flow before the service links; both emerge as you scroll.
- Curtains: start closed over the centre, part (further on narrow screens) until clear of the words, then the text fades in; top and bottom feathered.
- The script "Freya" has extra paint room (padding with matching negative margin) so Great Vibes swashes are never clipped.
