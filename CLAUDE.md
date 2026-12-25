# CLAUDE.md: Pestle

> Approved by the user on 2026-12-24. This file holds the rules any coding agent must follow on
> Pestle. It does not repeat the design: that lives in `FRONTEND_SPEC.md` and `APP_BLUEPRINT.md`.
> Revised on 2026-12-24 at the user's request with the landing motion rules.

## What Pestle is

A mobile-first web app. A farmer or agro-dealer in Nigeria photographs a pesticide label, Pestle reads the active ingredients with an AI model on Adaption, the user confirms them, and Pestle stamps a verdict on an inspection docket: **BANNED**, **HIGHLY HAZARDOUS** or **NOT ON THE LISTS**, with the source of every claim. Built for ForgeHacks December 2026, AI for Social Good track. Deadline 27 December 2026, 12:00 PM ET (6:00 PM Lagos).

## Read these before touching anything

| File | What it settles |
|---|---|
| `FRONTEND_SPEC.md` | every token, class string, copy string, state and motion value. **If anything conflicts with it, it wins on design.** |
| `APP_BLUEPRINT.md` | routes, data contracts, state ownership, dependencies, build order |
| `BUILD_GUIDE.md` | step-by-step build, test, deploy and submission checklist |

## Truth rules (never break)

- **No invented facts.** Every list row carries `source_url`, `edition` and `retrieved_on`. A row without a source fails the tests. The facts the build needs are already sourced in `FRONTEND_SPEC.md` section 12; anything new is sourced first, never guessed.
- **Verdict rules R1 to R4** are fixed: the worst ingredient decides; Banned regardless of manufacture date; the user confirms extracted ingredients before any verdict; the NAFDAC number is shown "as read, not verified".
- **The third verdict is "NOT ON THE LISTS".** Never "Permitted", "Safe" or "Approved".
- **No protective-equipment or handling advice.** Show only the WHO hazard class meaning.
- **No count-up** on the sourced figure `20` or on any verified number.
- **Sample labels** are ours and must print `SAMPLE LABEL MADE FOR THIS DEMO. NOT A REAL PRODUCT.` The only real photo is the Wikimedia Commons paraquat bottle by Lordcolus, CC BY 2.0, credited wherever it appears.
- **Official manufacturer label PDFs** are private test inputs only. Never commit them or show them in the app.
- **Malformed AI output becomes `unreadable`,** never a guessed value.

## Privacy and secrets

- Photos are **never stored**: not on disk, not in a database, not in logs. The photo is sent to Adaption for reading and discarded. It is sent again only when Adaption refuses the first request (busy, or the reply format), never kept for later.
- Shared slips (`/slip/[code]`) carry results only, never the photo.
- `ADAPTION_API_KEY` lives in `.env.local` and Vercel environment settings only. It never reaches a client component. `.env*` is git-ignored. Grep the production build output for the key prefix before every deploy.
- The model in use is `gemma-4-31b-it`, set as `ADAPTION_MODEL` in Vercel. Do not change it without repeating the model test in `APP_BLUEPRINT.md` section 6.

## Design rules (short form; full values in `FRONTEND_SPEC.md`)

- Name: **Pestle**. Wordmark is the typeset word `PESTLE` in Big Shoulders Stencil. Favicon is a typeset `P`, paper on ink. No drawn logo.
- Signature: the verdict stamp, tilted −4°, crossing the docket's right edge (inside the edge at ≤ 380 px).
- Fonts: Big Shoulders Stencil, Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono (all OFL). No substitute faces.
- Colours only from the `@theme` tokens. Verdict colours always appear with a word and a glyph.
- Icons: hand-authored inline SVG only, 1.75 px stroke, square ends. No icon package, no emoji, no typed symbols.
- Loading uses skeleton shimmer, never a spinner.
- Motion uses `motion` imported from `motion/react`. Every motion obeys reduced motion.
- **The landing page moves from the hero to the footer (user's instruction).** Every section has one motion idea, listed in `FRONTEND_SPEC.md` 7.3. Do not remove it, and do not add a second idea to a section. Only `transform`, `opacity` and `clip-path` move, `Check a label` never waits, and nothing is hidden without JavaScript, in print or with reduced motion.
- **The 3D phone turns (user's instruction).** It turns sideways as the page scrolls down, back as it scrolls up, and by hand with a mouse, a finger or its two buttons, on computers and phones. It must never trap page scroll.
- No em dashes in any interface copy, code comment or document. British English.

## Mandated tools: install and use them as specified

ReactDrops Soap Bubble, Refracted Text, Topographic Flow, Fan Gallery and Chromatic Button; Systaliko `animated-menu`; `react-3d-mockups` with `three` 0.186.x, `@react-three/fiber` 9.8.2 and `@react-three/drei` 10; `motion` 15.0.3; `react-zoom-pan-pinch` 4.4.0; `lz-string` 1.5.0; `fastest-levenshtein` 1.0.16. Install registry items with `npx shadcn@latest add <url>`, read every installed file and the ReactDrops licence in full, keep licence notices in the source, and preserve configured `false` and `0` values. These are the design. A hand-rolled imitation, a static picture or a quieter effect is a failed build, not a fallback. The still, data-saver, slow-phone and reduced-motion paths written in the spec are required states of the same component, not substitutes.

**Mockups rule (user's instruction):** React 3D Mockups is the one mockup tool. There is no alternative tool. If it fails, retry, diagnose and fix until it works, and report a specific blocker only if one exists.

## Code rules

- TypeScript strict. `camelCase` in JavaScript and TypeScript. A JSDoc comment on every function.
- Pure functions for rules, matching and slip codes, with vitest tests.
- Newer requests always win: tag requests with an incrementing id and ignore stale responses.
- Commits are authored by the repository's owner, `dr4ken-soul`, with no co-author line.
- Hosting on Vercel Hobby; route handlers set `export const maxDuration = 60`.

## COMPLETE IMPLEMENTATION RULE

**This is a command, not advice. Any agent reading this file must follow it.**

Whenever the user says **"build completely"**, it means implementing everything from beginning to end: every requested feature, function, integration, configuration and deployment. This includes actual live integrations, not just local implementations, mockups or partial builds.

Nothing may be skipped, postponed or left unfinished. Complete the implementation, run all possible tests, verify functionality and fix any issues found.

The only acceptable remaining steps are providing `.env` credentials or secrets that require the user's input, and final live testing or confirmation that requires the user's participation.

Never claim a task is complete while any implementation remains unfinished. If genuinely blocked by an external dependency or permission, clearly explain the blocker and what is needed.

**Definition of done:** everything requested is fully built, integrated both locally and live, configured and verified, with nothing outstanding except the explicitly permitted steps above.
