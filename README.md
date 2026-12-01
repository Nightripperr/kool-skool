# Kool Skool

An independent, static music and campaign website.

Live site: https://nightripperr.github.io/kool-skool/

## Experience

- A cinematic stage opening with the approved wah pedal and raised sock.
- A record selector with music videos and the album.
- A responsive stagewear lookbook with five campaign concepts.
- Intentional close views of the headwear, guitar, pedal, picks, and drums.
- An accessible artwork gallery with on-demand 4K loading, pan controls, and shareable artwork links.
- Individual master, social, and print downloads, plus the complete social image kit.

## Editing

The site uses plain HTML, CSS, and JavaScript. No build process or external runtime dependency is required.

| File | Purpose |
| --- | --- |
| `index.html` | Content, metadata, navigation, lookbook, campaign kit, dialogs |
| `style.css` | Site layout, responsive styles, motion preferences |
| `music.js` | Music selector, scrolling, gallery, downloads, share links |
| `details.js` | Artwork scene data and close-view interactions |
| `details.css` | Details section layout |
| `assets/campaign/` | Supplied campaign originals and social kit |

Gallery links use `#campaign-sweats`, `#campaign-tees`, `#campaign-headwear`, `#campaign-guitar`, and `#campaign-drums`.

## Artwork

The five concepts are washed sweats, women's tees, headwear, guitar and picks, and a drum kit. Lightweight WebP previews load during browsing. Original 4096 × 5120 JPEGs load only when a visitor asks for a close view or download.

The supplied originals are preserved without recompression in three directories:

- `assets/campaign/masters/`: 4096 × 5120 JPEGs.
- `assets/campaign/social/`: 1080 × 1350 JPEGs.
- `assets/campaign/print/`: 3300 × 4100 JPEGs, supplied with bleed.

These are campaign concepts, not a live checkout or inventory catalog. Print settings should be confirmed with the selected printer. Public source availability does not grant rights to the band's music, name, or artwork.

## Publishing

GitHub Pages serves the repository's `main` branch from the root. `.nojekyll` preserves direct static delivery. Commit changes to `main` and check the Pages deployment before announcing an update. Previous versions remain in Git history.

## Campaign update · December 1, 2026

Integrated the supplied 4K, social, and print artwork; expanded the lookbook; added the details section, gallery zoom, per-artwork sharing, and the campaign download kit. The red, ivory, and charcoal direction and existing music choices are retained.
