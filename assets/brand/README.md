# MK logo

Five rounded shapes: the **M**'s right stem doubles as the **K**'s stem, and the M's middle bowl carries the orange accent. Each shape has three round corners and one tight one; the site's cards and buttons reuse that "signature corner".

## Which file to use

| File | Use it for |
|---|---|
| `mk-logo-filled-dark.svg` / `.eps` / `.png` | Main logo on dark backgrounds |
| `mk-logo-filled-light.svg` / `.eps` / `.png` | Main logo on white or light backgrounds |
| `mk-logo-outline-dark.svg` / `.eps` / `.png` | Large or decorative use on dark: posters, splash screens, merch |
| `mk-logo-outline-light.svg` / `.eps` / `.png` | Same, on light backgrounds |
| `business-card-front.svg`, `business-card-back.svg` | Print card, 3.5 × 2 in plus 3 mm bleed on each side. Text is live; outline it before sending to a print shop. Rebuild with the **Download SVG** button in the site's card modal |
| `portfolio-qr.svg` | QR code for the portfolio URL, black on white with the standard 4-module quiet zone |
| `mk-avatar.png` | Profile pictures (LinkedIn, GitHub, Steam); sites crop it to a circle |
| `mk-favicon.svg`, `apple-touch-icon.png`, `mk-icon-512.png` | Browser tab, phone home-screen and app icons |
| `og-image.png` | Link preview on LinkedIn, WhatsApp, X (1200 × 630). Built from `tools/og-image.html`; the render command is at the top of that file |

PNGs are 2048 px wide with transparent backgrounds. Prefer the SVGs wherever they are accepted; give printers and Illustrator the EPS files (RGB colour, transparent background).

## Colour rules

- Brand version (files, print, profiles): white or near-black mark, orange bowl **#FF4D00**.
- On the website the orange piece follows the accent switch in the footer: orange (default) or white.
- Leave clear space around the logo of at least one stem width of the M.
- Don't stretch it, round the tight corners, or move the orange to another shape.

## Changing the logo

All versions come from one file, `mk-logo.js`, which `tools/import-logo.js` generates from `source/mk-logo-source.svg`. After changing it, regenerate:

```
node tools/export-logo.js
```

That rewrites the SVGs and EPS files. To redo the PNGs, render each SVG at the size in the table above (any browser or vector tool works).
