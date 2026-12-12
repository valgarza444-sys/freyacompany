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
