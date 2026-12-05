# TO DIRECT v2: "Cloud Field Guide" (full product rebuild)

## PROJECT_BRIEF
- **Client:** TO DIRECT ("Learn before you invest"), a financial-literacy platform for Indian youth.
- **Ask (v2, palette revised):** bright light palette only (cream, cream green, baby blue, cyan, light and baby pink, baby orange); no dark surfaces. Light theme by default.
  - Rebuild every page and feature of the client's draft (todirect.vercel.app, public site and learner app) with a new palette: sky blue, white, cream green, baby pink and lavender.
  - Lead with animation, interactivity, UI/UX and gamification.
- **"Invest in real life"** means the ₹10,000 virtual sandbox, used before opening a real Demat account. No real money moves anywhere.
- **Finn** is the uncle-coach. He nudges you on every screen and answers questions; the answers are scripted from the draft for now. The live AI comes in Phase 2.

## ARCHITECTURE
- Single-page app with hash routing, in static HTML, CSS and vanilla JS. There are no runtime dependencies and the fonts are self-hosted.
- Files:

| File | Contents |
|---|---|
| `js/data.js` | All content copied from the draft. Edit copy here. |
| `js/core.js` | rAF clock, state (localStorage `todirect.state.v3`), theme, XP, levels, quests, badges, toasts, confetti, chimes, modal, router with wipe transition, reveal, tilt, cursor, simulated live prices |
| `js/terrain.js` | Canvas contour map, tinted per section tone |
| `js/finn.js` | Finn drawer, intents, per-route nudges |
| `js/public.js` | Public pages: home, how-it-works, curriculum, practice, about, privacy, terms, sign-in, onboarding, baseline |
| `js/app.js` | Learner workspace (`#app`, `#app-learn`, `#topic-*`, `#lesson-*`, `#quiz-*`, `#app-practice`, `#app-coach`, `#app-playground`, `#app-quizzes`, `#app-profile`, `#app-settings`) and `#admin` |
| `js/boot.js` | Wires the shared page chrome and starts the router |

- **Phase 2:** Vercel plus Supabase (auth, Postgres with row-level security), a server-side Anthropic API route for Finn (key kept in server secrets, with rate limits and a cost cap), and Sentry. This needs the client's accounts.

## DESIGN_BRIEF
- **Palette:**

| Role | Colours |
|---|---|
| Baby blue | `#C2E4FF`, `#9FD4FF` |
| Cream green | `#E6F4D7`, `#B5DC92` |
| Baby / light pink | `#FFCCDC`, `#FFA9C4` |
| Cyan | `#A8EEF5`, `#5EDDEB` |
| Baby orange | `#FFD6AE`, `#FFB77A` |
| Cream (page) | `#FFFBF2` |
| Text (deep ink, the only dark colour) | `#24304A` |
| Logo blue | `#5B7CF0` |

  - Dark theme, with "light islands" that keep the pastel hero surfaces in both themes.
- **Type:** Archivo, expanded, for headlines; Instrument Serif italic for the human voice; DM Mono for labels.
- **Motion:**
  - Loader iris and 3-colour route wipe.
  - Hero line reveal; Finn floats, blinks and talks.
  - Orbiting rings, auto-advancing steppers, scroll reveals and count-ups.
  - Card tilt, magnetic cursor labels, confetti and a level-up overlay.
- **Reduced motion** turns all of this off, and the terrain becomes static.

## BUILD_NOTES: draft content decisions to confirm with the client
- **₹10,000 is used everywhere** for the sandbox capital. The draft mixed amounts.
- **Lesson counts follow the real lesson list** (4, 3, 1, 1, 1, 1, 1 = 12). The draft's home page claimed 4 to 5 lessons per topic.
- **"Tale of Two Savers":** the lesson text says about ₹1.8 Cr and ₹1.05 Cr. The widget computes monthly compounding (about ₹2.5 Cr and ₹1.06 Cr). Fix the copy or the assumption.
- **Needs the client's confirmation** before launch:
  - Testimonials, the news briefing, admin cohort numbers, and the demo learner's quiz history are draft or demo content.
  - The "full compliance with SEBI" statement.
- **Not connected yet:**
  - Google and Microsoft SSO and the magic link explain that they arrive in Phase 2.
  - "Export JSON" uses Copy, because downloads are blocked in the artifact viewer.
  - DPDP erasure wipes this browser's data only.
- **Finn's answers and the Apex audit** are rule-based scripts, and the screens say so.
- **The lesson video** is an animated preview player standing in for real video.

## QA_REPORT (headless Chromium; no real devices)
- 24 routes at 1440, 390 and reduced motion: 0 console errors, 0 horizontal overflow.
- **End-to-end flow passed:** baseline (100%), then lesson complete, quiz pass, virtual trade, Finn question and calculator. XP reached 215 (Level 2, Foothills) with 3 badges.
- **axe-core:** 0 serious or critical issues on 27 views, in light and dark.
- **Not run:** Lighthouse, Safari, Firefox, real phones.

## RUNBOOK
- Run locally with `cd site && python3 -m http.server 8765`, then open http://localhost:8765.
- To reset the demo, use Settings → Reset progress.
