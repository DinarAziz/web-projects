# Handoff

## Resume here (saved 2026-10-26)

Live at https://serverbaik.my.id: the first version (commit 88d6599), deployed 26 October at 10:50.

Committed but **not deployed yet**:
- Certificates section rebuilt from the real files in `sertifikat/` (kept out of git): featured award
  "1st place, Axioo Smart Solution 2025", then Gamelab (6, with scores and verify links to
  www.gamelab.id/certificate/<ID>), Oracle Academy (2), LearningX (4). Images in `portal/assets/img/certs/`
  (`<slug>.webp` 1600px, `<slug>-sm.webp` 640px). Click opens a `<dialog>` viewer with arrows and Esc.
- Three.js hero backdrop (`portal/assets/hero-scene.js`, three r170 vendored in `assets/vendor/`): low-poly
  terrain displaced in the vertex shader, colours read from the CSS tokens, pointer parallax, paused off-screen,
  static under reduced motion, loaded on idle from `main.js`.
- Section order now: hero, projects, experience, certificates, skills, education, contact.
  Experience mentions the six Gamelab classes and the Educa Studio PKL (Aug 2025 to Jan 2026, grade A).
- `deploy/nginx-portal.conf` gained gzip for CSS, JS and SVG.
- CV download button in the hero (`portal/assets/dinar-aziz-cv.pdf`, version without phone number) and PaperForge
  in the GitHub list (29 December 2026).

Checked locally in Chrome (desktop and 390px, light and dark): no console errors, no horizontal scroll,
scene renders, viewer opens and steps. Impeccable detector leftovers judged intentional: image flush in the
viewer, `overflow-x: clip` on body for the full-bleed canvas, a false "cramped" on the GitHub list,
hairline border plus shadow on hover cards.

Next:
1. User asked to tidy the site further; review with them what still feels off.
2. Deploy: steps in README (zip `index.html assets`, push with the scripts, run
   `sh /sdcard/rg/portal-termux.sh` in Termux). Then check https://serverbaik.my.id and the viewer.
