# MK logo

A wireframe **M** (3D mesh) beside a pixel-art **K** (22 pixel rows, the exact height of the M), with one accent pixel at the K's top tip.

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
| `mk-favicon.svg`, `apple-touch-icon.png`, `mk-icon-512.png` | Browser tab, phone home-screen and app icons (no mesh lines, which vanish when small) |

PNGs are 2048 px wide with transparent backgrounds. Prefer the SVGs wherever they are accepted; give printers and Illustrator the EPS files (RGB colour, transparent background, mesh lines are real cut-outs).

## Colour rules

- Brand version (files, print, profiles): white or near-black mark, accent pixel **#FF4D00**.
- On the website the accent pixel follows the theme: orange (Studio), white (Mono), sky blue (Blueprint).
- Leave clear space around the logo of at least one stem width of the M.
- Don't stretch it, recolour the mesh lines, or change the pixel K's shape.

## Changing the logo

All versions come from one file, `mk-logo.js`. Edit it, then regenerate:

```
node tools/export-logo.js
```

That rewrites the SVGs and EPS files. To redo the PNGs, render each SVG at the size in the table above (any browser or vector tool works).
