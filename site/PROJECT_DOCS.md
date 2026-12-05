# TO DIRECT: "The Field Guide" rebuild (Phase 1)

One source of truth for this build, kept short as the brief allows.

## PROJECT_BRIEF
- **Client:** TO DIRECT, a financial-literacy platform for India's youth ("Learn before you invest").
- **Ask:** a full redesign and rebuild of the draft site (todirect.vercel.app). Same content and features, new body: immersive, highly interactive, gamified, smooth and crash-resistant. Finn is the uncle-guide persona.
- **Audience:** college students, first-job earners, aspiring investors, lifelong learners.
- **Conversion:** start learning free (sign-up).
- **"Invest in real life" means** virtual-capital practice (₹10,000 sandbox) before opening a real Demat account. No real money moves.
- **Phase 1 (this build):** a gamified front-end demo. **Phase 2:** accounts, database, and the live AI brain for Finn.

## ARCHITECTURE
- **Class:** brand and product-marketing site for an education platform, with interactive learning demos.
- **Matrix:** frontend and motion REQUIRED. SEO basics REQUIRED. Gamification REQUIRED, stored on the device only in Phase 1. Accounts, database, AI and monitoring REQUIRED in Phase 2. Payments, CMS and real brokerage NOT APPLICABLE.
- **Stack:** static HTML, CSS and vanilla JS. Zero runtime dependencies, self-hosted fonts. Rejected: Next.js, GSAP and Three.js. Nothing in Phase 1 needs them, and every dependency is weight and crash surface.
- **Phase 2 recommendation:** Vercel plus Supabase (auth, Postgres with row-level security, backups) plus an Anthropic API route on the server for Finn, with the key in Vercel secrets, rate limiting and a cost cap. Add Sentry for monitoring.

## DESIGN_BRIEF
- **Concept:** learning money is a climb across a contour map. Signature move: a living topographic map generated live behind every section. It rises under the cursor like a hill, ripples where you tap, and drifts as you climb (scroll).
- **Adjectives:** clear, adventurous, trustworthy. **Never:** hype-y, casino-like, preachy.
- **Palette (by role):**

| Role | Colour |
|---|---|
| Paper | cream-green `#EEF1DE` |
| Sage | `#DCE5C3` |
| Ink / night | navy `#0B1E3F` |
| Contours | olive `#6B7A2E` |
| Data | blue `#1F5FD6`, cyan `#25C4D8`, green `#1F9D6B` |
| "You are here" (only) | orange `#FF7A1A` |
| Labels | gray `#5D636B` |
| Off-white | `#F6F5EE` |

- **Type:**
  - Archivo variable, pushed to its expanded width, for poster headlines.
  - Instrument Serif italic for the human voice.
  - DM Mono for survey labels.
- **Chapters:**
  1. Hero (base camp)
  2. Fog slider (traditional vs TO DIRECT way)
  3. Pinned sideways route (Assess, Learn, Test, Practise)
  4. Time machine (compounding vs inflation)
  5. ₹10,000 sandbox
  6. Finn
  7. Curriculum
  8. Trailheads
  9. Pedagogy and ethics
  10. Join and footer
- **Gamification:** 10 quests, XP, 6 levels (Base Camp to Summit), badges, day streak, HUD, trail log, level-up overlay with confetti. Finn nudges the next quest and the next topic to learn.

## BUILD_NOTES
- **Files:**
  - `index.html` holds all real content as semantic HTML.
  - `styles.css` holds the tokens and themes.
  - `js/core.js` holds config, the clock, theme, game engine, cursor, nav and loader.
  - `js/terrain.js` draws the map.
  - `js/sections.js` runs the chapters.
  - `js/finn.js` runs Finn.
- **Tunables:** `CONFIG` at the top of `js/core.js`, which holds contactEmail, themes, levels and streak bonus. The `T` block in `terrain.js` holds the map settings.
- **Engine ownership:**
  - One `requestAnimationFrame` clock (`TD.subs`) and one passive scroll listener.
  - Native scroll only, with no scroll hijacking.
  - Each animated property has a single writer.
  - A frame task that throws is removed and logged, never crashing the page.
  - Each section module is wrapped in its own error guard.
- **Layering:** section background (z0), then the fixed contour canvas (z1), then content (z2). Each section owns its colours, so text always matches its background.
- **Tiers:**
  - Tier 2 (desktop): 16px grid, 15 contours, device-pixel ratio up to 1.5.
  - Tier 1 (phones and low-power devices): 22px grid, 11 contours, 30fps when idle, full rate while scrolling.
  - Tier 0 (reduced motion): static map, no loader, the route as a vertical stack.
- **LCP element:** real HTML text (the hero h1), never the canvas.
- **Run locally:** `cd site && python3 -m http.server 8765`, then open http://localhost:8765.

## QA_REPORT (actually run, in this cloud container)
- **Tools:** Playwright (Chromium, headless) at 1440×900 and at 390×844 (mobile emulation, touch), plus reduced-motion. Scripts are outside the repo.
- **Console:** 0 errors and 0 failed requests at both widths and in reduced motion.
- **Horizontal overflow:** none (scrollWidth equals viewport at 1440 and 390).
- **Interactions exercised:**
  - fog slider to 100%
  - quiz answer
  - inflation slider
  - sandbox handle drag (mouse) and keyboard arrows (mobile)
  - stress scenario
  - rationale and lock
  - Finn chips and a typed question
  - trail log

  Result: 7 quests completed, 240 XP awarded, level-ups fired.
- **Accessibility:** axe-core 4.x scan reports 0 violations at 1440 and 390. Earlier serious contrast issues were fixed.
- **Frame rate:** headless rAF measured about 57–60/s. Headless software rendering is only indicative; this is NOT a real-device smoothness claim.
- **Not run:**
  - Lighthouse (not installed here).
  - Real-device tests on iPhone and Android.
  - Safari and Firefox.
  - Load tests (no backend in Phase 1).

## SECURITY_CHECKLIST (Phase 1)
- No secrets anywhere. No backend and no API keys in the client.
- Sign-up is honest: with no `contactEmail` configured it says nothing was sent, and SSO buttons say they're not connected.
- All user text is written with `textContent` (chat, toasts).
- Phase 2 needs:
  - server-side validation
  - row-level security in Supabase
  - rate limits on the AI route
  - security headers and CSP on Vercel
  - backups plus one restore test before launch

## DELIVERY
- **Live in this preview:** every interaction and all gamification, stored in the browser only.
- **Labelled previews:**
  - Finn answers are scripted and syllabus-grounded. No AI is connected.
  - Market ticks and stress scenarios are simulated or hypothetical.
  - Sign-up and SSO are not connected.
- **Client to confirm** (carried over verbatim from the draft):
  - the three testimonials (left out of this build until confirmed real)
  - "SEBI non-advisory compliant" (left out until verified)
  - the legal pages (listed in the footer, not linked)
- **Missing real assets:** logo (a contour-mark stand-in is used), Finn artwork (original SVG drawn here), contact email.

## BUILD_LOG
- **Class:** education brand site with a gamified preview.
- **Matrix in one line:** front end, motion, gamification and SEO now; auth, database, AI and monitoring in Phase 2.
- **What worked:**
  - Per-section canvas colouring kept seams crisp.
  - The queued toasts.
  - One clock with guarded tasks.
- **Fell short:** no real-device performance numbers yet, and no Lighthouse run.
- **Bar to beat:** measured 60fps on a mid-range Android, and Lighthouse mobile at 90+.
