# Portfolio rating & improvement list — 17 Dec 2026

Old = last commit (`47db1ee`, before the redesign). New = the redesign currently on `ad-landing` (uncommitted).
Measured in the browser at 1440×900 (desktop) and 375×812 (phone mode). Scores are my judgment applied to the published criteria below; the numbers under "Evidence" are measured.

## How it was rated

| Source | What it says | Used for |
|---|---|---|
| [Awwwards evaluation](https://awwwards.com/about-evaluation) | Design 40%, Usability 30%, Creativity 20%, Content 10% | The weighted score |
| Game-dev hiring guides ([MAGES](https://mages.edu.sg/blog/game-developer-portfolio-guide/), [Duke](https://sites.duke.edu/prattgsps/career-communications-team/me-my-career/your-online-presence/portfolio/), [Wayline](https://www.wayline.io/blog/game-developer-portfolio-tips-personal-website-resume), [Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-news/how-to-build-a-game-dev-portfolio-that-gets-you-hired), [TargetJobs](https://targetjobs.co.uk/careers-advice/creative-arts-media-and-design/i-want-work-video-game-developer-part-2-how-get-hired)) | Watchable/playable work immediately, best work first, 3–5 focused projects, case studies with role and process, code samples, easy contact, test on real phones | The hiring checklist |
| WCAG 2.2 AA | Text contrast 4.5:1 (3:1 for large text), touch targets at least 24×24 px | Accessibility checks |
| [web.dev Core Web Vitals](https://web.dev/articles/defining-core-web-vitals-thresholds) | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Speed (only roughly measurable on localhost) |

These guides are career blogs and course sites, not hiring research; treat them as practical advice.

## Scores

| Criterion (weight) | Old | New | Why |
|---|---|---|---|
| Design (40%) | 6 | 8 | New: one shape system from the logo, clear hierarchy. Old: rounded logo on sharp hairline boxes, mono caps everywhere. New loses points for repeated images (Services reuses Work screenshots) and length. |
| Usability (30%) | 6 | 7 | New: far less small/caps text, work 4× higher on phones. Loses points for 7 contrast failures, hover-only slide arrows on touch, 14 small targets, longer mobile page. |
| Creativity (20%) | 7 | 7.5 | New: the assembling, cursor-reactive MK mark is distinctive. The rest (marquee, glow cards, tilt) are common patterns. Old's live 3D engine viewport was also original. |
| Content (10%) | 7 | 7 | Same strong content (playable demos, case studies). Both miss testimonials, code links and results. New drops gameplay from the first screen. |
| **Weighted** | **6.3** | **7.5** | Awwwards "Site of the Day" reportedly needs about 8.0 (unconfirmed). Target after the fixes below: 8.5+. |

## Evidence (measured)

| Check | Old | New | Target |
|---|---|---|---|
| Text below 14 px (share of characters) | 23.6% | 11.1% | < 10% |
| Text below 12 px | 7.4% | 0% | 0% |
| ALL-CAPS letter-spaced text | 15.4% | 0.6% | labels only |
| Contrast failures (of ~350 text elements) | 0 | 7 | 0 |
| Touch targets under 24 px | 16 | 14 | 0 (inline sentence links are exempt) |
| Phone: page length | 22.6 screens | 26.5 screens | ≤ 18 |
| Phone: first project | 9.9 screens down | 2.3 screens down | ≤ 2 |
| Phone: first gameplay video/clip | 0.9 screens (hero tiles) | none on first screen | first screen |
| Phone: contact section | 20.8 screens down | 23.9 screens down | shorter |
| One h1, no skipped heading levels, all images have alt, all controls named | ✅ | ✅ | ✅ |
| Layout shift (CLS) | 0 | 0 | ≤ 0.1 |
| LCP on localhost | 136 ms | 88 ms | ≤ 2.5 s on the live site (re-test with PageSpeed Insights after deploying) |

### Hiring checklist

| Guidance | Old | New |
|---|---|---|
| Something to watch or play on the first screen | ✅ two gameplay tiles | ❌ only a "Watch the reel" button |
| Best work first | ❌ services before work | ✅ |
| 3–5 focused projects | ⚠️ 6 client + 2 games, equal weight | ⚠️ same |
| Case studies show problem, role, process, result | ⚠️ role + highlights, no problem/result | ⚠️ same |
| Code samples / GitHub per project | ❌ | ❌ |
| Contact easy to find | ✅ | ✅ "Let's talk" in the header |
| Tested on real phones | ❌ | ❌ phone mode only |
| No sloppy details | ✅ | ❌ old logo in icons and link previews (see #1) |

---

## Improvements, with solutions

Priority: **P1** fix before sharing the site · **P2** strongly recommended · **P3** nice to have.
Effort: **S** under an hour · **M** a few hours · **L** a day or more. "Needs you" = I need facts or a decision from you.

### P1 — fix before sharing

**1. Icons and link previews still show the old wireframe logo** · S
- Problem: `mk-favicon.svg`, `apple-touch-icon.png`, `mk-icon-512.png`, `og-image.png` (the picture LinkedIn/WhatsApp show when the link is shared), `mk-avatar.png`, the business-card SVGs and the EPS/PNG logo files were not regenerated after the logo changed. A recruiter sees the old mark in the browser tab and in every shared link.
- Solution: run `node tools/export-logo.js`, re-render the PNGs from the new SVGs, rebuild `og-image.png` from `tools/og-image.html` with the new mark and new fonts, bump `?v=` on the og:image URL so LinkedIn refetches it. Also update the intro of `assets/brand/README.md`, which still describes the wireframe M and pixel K.

**2. No gameplay on the first screen** · M
- Problem: every hiring guide says reviewers skip candidates they can't watch or play quickly. The old hero had two gameplay tiles; the new one has only a button.
- Solution: under the hero text, replace the stats card with a strip of three muted, looping clips (The Seed, Tidy Up, Vehicle Showroom), each opening the full video. Move the four stats into one line of small text under the intro. Load the clips' posters first and the videos only when visible, to keep the page fast.

**3. The phone page is too long (26.5 screens; contact is 24 screens down)** · M
- Solution:
  - Services: turn the six image cards into a compact two-column list (title, one line, "See the project" link). Their images duplicate the Work section. Saves about 4 phone screens.
  - Work: show 3 featured projects (Showroom, Toyota, ZHAKAAS 40+ titles) as large cards and the other 3 as a compact "More work" row (also matches the "3–5 focused projects" advice).
  - Games: on phones, show 3 key facts instead of 6 and keep the rest inside "Gameplay & engineering notes".
  - Target: 18 screens or fewer.

**4. Seven contrast failures** · S
- Filter counts "(01)" are 4.09:1 because of 60% opacity → use the muted text colour instead of opacity (6.3:1).
- Slideshow arrows are invisible until hover, so touch users never see them → keep them visible on touch devices (`@media (hover: none)`).

**5. Fourteen touch targets under 24 px** · S
- Slide dots are 8×6 px → keep the small dot visually, but give each button a 24×24 px hit area.
- Stand-alone text links ("See it: …", "Get in touch", "Résumé (PDF)") are 23 px tall → add a little vertical padding (min-height 24 px, ideally 44 px on phones).

### P2 — strongly recommended

**6. Case studies don't state the problem and the result** · M · needs you
- Solution: give each project three short parts: **Challenge** (what the client needed), **What I did**, **Result** (one number or outcome, e.g. "build time per client cut from X to Y", "rated N on Play Store", "N installs"). I can restructure the modal; I need the real numbers from you.

**7. No code samples** · M · needs you
- Guides consistently ask programmers for code. Client code is private, but your own games aren't.
- Solution: add a "Code sample" link per original game: a public GitHub gist or repo with one well-commented system (e.g. The Seed's swarm update step, the Tidy Up placement/seed tool). Link it from the game card and the case-study modal.

**8. No testimonials** · S · needs you
- Solution: one to three short quotes from a client, lead or colleague (with permission), with name and role, placed between Services and Experience. Even one quote helps client conversions.

**9. Hero text depends on the entrance animation** · S
- Problem: measured in a background tab, the hero text stayed at opacity 0 until the tab was shown. Screenshot bots and some crawlers may capture a blank hero.
- Solution: make text visible by default and only animate after the page script adds a "ready" class (or animate position only, not opacity).

**10. Header "Card" button is unclear** · S
- Solution: rename to "Business card" with a small card icon, or remove it from the header (it's also in Contact and the menu). Fewer header choices make "Let's talk" stand out.

**11. Speed** · S–M
- Load `qrcode.min.js` only when the business card opens (it's only used there).
- Minify `main.js` (100 KB unminified).
- Limit the Bricolage Grotesque font request to the weights used (500–800); its file is the largest font (76 KB).
- After deploying, run PageSpeed Insights on the live URL and confirm LCP ≤ 2.5 s and CLS ≤ 0.1 on mobile.

### P3 — nice to have

**12. Carry the logo idea further** · M
- The mark is the most original part of the site and only appears in the hero. Ideas: case-study modal opens with the five pieces sliding apart as a transition; the footer mark reacts to the cursor; the section bowl markers fill in as you scroll past each section.

**13. Test on real phones** · S · needs you
- Check iPhone Safari and an Android phone: hero mark size, lab demos with touch, video playback, the mobile menu.

**14. Contact form needs an email app** · S · needs you
- The form opens a draft in the visitor's email app; on a work laptop or phone without one, nothing happens.
- Solution: send the form through a static form service (Formspree, Web3Forms), which needs a free account in your name, and keep email/WhatsApp as alternatives.

---

## Suggested order

1. Items 1, 4, 5, 9 (quick, measurable fixes).
2. Items 2 and 3 (the biggest score gains: first-screen gameplay and a shorter page).
3. Items 6, 7, 8 once you send the facts, quotes and code links.
4. Re-measure with the same checks and re-score.
