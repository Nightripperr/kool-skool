# Kool Skool

The site at https://nightripperr.github.io/kool-skool/ — a scroll-through experience for the
St. Louis band Jesse Johnson took to Capitol Records in 1990.

Static files, no build step needed to deploy: GitHub Pages serves `index.html` from `main`.

| File | Purpose |
| --- | --- |
| `index.html` | The page (generated from `src/body.html` by `build.py`; edit either and run `python3 build.py`) |
| `styles.css` | All styling, including the phone layout and reduced-motion fallbacks |
| `app.js` | Scroll film (GSAP ScrollTrigger + Lenis), glass pill menu, wah-pedal player, 3D record, curtain, lookbook, gallery zoom, contact form, cursor |
| `assets/img/` | Graded, responsive WebP cuts of the artwork (`manifest.json` holds the blur placeholders) |
| `assets/vendor/` | GSAP 3, ScrollTrigger, Lenis — self-hosted, no CDN |
| `assets/fonts.css` | Source Serif 4 and Source Sans 3 inlined as WOFF2 (OFL licences in `assets/fonts/`) |
| `assets/campaign/` | The supplied 4K masters, print and social JPEGs, untouched, plus the social kit zip |

## Things to know

- **Contact email**: set once at the top of `app.js` (`CONTACT_EMAIL`). The form opens the visitor's mail
  app with everything filled in; the address is also shown with a copy button.
- **Player**: the pedal player streams the songs through the YouTube player API (youtube-nocookie.com), so
  it only works on a real web server, not from a `file://` open. If YouTube can't load, every play
  control falls back to opening the song on YouTube.
- **Intro**: plays once per browser session (sessionStorage).
- **Lookbook detail zooms**: the hotspot coordinates live in `DETAILS` at the top of `app.js`.
