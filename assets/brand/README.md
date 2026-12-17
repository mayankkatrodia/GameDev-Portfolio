# MK logo

An **M** and a **K** drawn as thick lines with round ends and corners, with an orange accent stripe across the K's arm. The lines are stored expanded into filled shapes, so the mark looks the same in every file, at every size.

## Which file to use

| File | Use it for |
|---|---|
| `mk-logo-filled-dark.svg` / `.eps` / `.png` | Main logo on dark backgrounds |
| `mk-logo-filled-light.svg` / `.eps` / `.png` | Main logo on white or light backgrounds |
| `mk-logo-outline-dark.svg` / `.eps` / `.png` | Large or decorative use on dark: posters, splash screens, merch |
| `mk-logo-outline-light.svg` / `.eps` / `.png` | Same, on light backgrounds |
| `business-card-print.pdf` | **Send this to the print shop.** Business card, both sides: CMYK inks, text as outlines, 3.5 × 2 in plus 3 mm bleed, trim box and crop marks |
| `business-card-front.svg`, `business-card-back.svg` | The same card for screens (RGB, live text) |
| `business-card.json` | The card's design. The site's card window draws from it; change it in the card editor (below), not by hand |
| `fonts/` | Bricolage Grotesque ExtraBold in its headline cut (optical size 96), the website hero's look, so the print PDF outlines the card name in the same shape. Open Font License (`fonts/OFL.txt`) |
| `portfolio-qr.svg` | QR code for the portfolio URL, black on white with the standard 4-module quiet zone |
| `mk-avatar.png` | Profile pictures (LinkedIn, GitHub, Steam); sites crop it to a circle |
| `mk-favicon.svg`, `apple-touch-icon.png`, `mk-icon-512.png` | Browser tab, phone home-screen and app icons |
| `og-image.png` | Link preview on LinkedIn, WhatsApp, X (1200 × 630). Built from `tools/og-image.html`; the render command is at the top of that file |

PNGs are 2048 px wide with transparent backgrounds. Prefer the SVGs wherever they are accepted; give printers and Illustrator the EPS files (RGB colour, transparent background).

## Colour rules

- Brand version (files, print, profiles): white or near-black mark, orange accent **#FF4D00**.
- On the website the orange piece follows the accent switch in the footer: orange (default) or white.
- Leave clear space around the logo of at least one line width of the M.
- Don't stretch it, change the line weight, or move the orange to another part.

## Changing the logo

All versions come from one file, `mk-logo.js`, which `tools/import-logo.js` generates from `source/mk-logo-source.svg` (an Affinity SVG export: stroked paths with round caps and joins, plus filled shapes; the one shape that isn't white or black becomes the accent). After changing the source, regenerate:

```
npm i --no-save clipper-lib@6.4.2
node tools/import-logo.js
node tools/export-logo.js
```

That rewrites `mk-logo.js`, the SVGs and EPS files. To redo the PNGs, render each SVG at the size in the table above (any browser or vector tool works), and `og-image.png` with the command at the top of `tools/og-image.html`.

## Changing the business card

Run the site locally and open `/tools/card-editor.html` in Chrome or Edge. Drag things into place (they snap to the safe area, the centre and each other), edit text, fonts, sizes and colours, and set the CMYK ink for each colour in the **Card** panel. To colour part of a line, select the words and pick a colour, or type tags: `Mayank Katrodia[orange].[/]` (also `[white]`, `[grey]`, `[black]` or any `[#RRGGBB]`). The print check at the bottom flags text in the cut zone, type under 6 pt, low contrast, a QR code that's too small, colour that stops short of the bleed, and too much ink.

Run `node tools/serve.js` from the repo root and open http://localhost:5500/tools/card-editor.html: every change then saves itself into this folder (`business-card.json`, both SVGs and `business-card-print.pdf`). Opened any other way, use **Save to repo** and pick the `GameDev-Portfolio` folder (Chrome or Edge). Commit the files, and the live site's card updates too.

**Import SVG** (or drop an `.svg` on the card) brings in a design: its shapes become one drawing that prints as CMYK vectors, and its text becomes editable text, keeping font, size, weight, spacing, alignment and coloured words. The pieces arrive grouped. **Shift**+click selects several items; **Group** / **Ungroup** (Ctrl+G / Ctrl+Shift+G) make them move together or apart. On the card a click picks a whole group; in Layers it picks one item.

**+ Pattern** puts a repeating texture (dots, grid, lines, diagonal lines or plus signs) over the background colour, behind everything else; select it in Layers to change it.

The renderer is `business-card.js`, the PDF writer `tools/card-pdf.js`, the importer `tools/svg-import.js`.
