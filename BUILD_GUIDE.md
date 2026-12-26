# Pestle: Build and verification guide

> Approved by the user on 2026-12-24. This is the build plan for the coding agent, not a log.
> Read `CLAUDE.md` first. Design values come from `FRONTEND_SPEC.md`; architecture from
> `APP_BLUEPRINT.md`. Revised on 2026-12-24 with the landing scroll motion and the turning 3D phone.

## 0. Complete implementation rule

"Build completely" means every requested feature, live integration, configuration and deployment end to end, not a mock, placeholder or local-only partial. Run all possible tests, verify, fix every issue. Only `.env` credentials or secrets requiring the user's input, and final live testing requiring the user's participation, may remain. Never call unfinished work complete; report genuine external blockers and what is needed. Definition of done: fully built, live-integrated, configured and verified except those two permitted steps.

## 1. Before writing code

1. Read `CLAUDE.md`, `FRONTEND_SPEC.md` and `APP_BLUEPRINT.md` completely.
2. Confirm the repo `github.com/dr4ken-soul/Pestle` exists and holds these four documents (the user pushes them).
3. Confirm `ADAPTION_API_KEY` is in `.env.local`, or in Vercel only, in which case prove it by reading a sample label on the live site. Make one call to `POST https://api.prod.adaptionlabs.ai/api/v1/chat/completions` with a short text prompt to prove the key works.
4. Re-check versions at install: next 16.5.3, react 19.3.1, typescript 7.1.2, tailwindcss 4.3.5, motion 15.0.3, react-zoom-pan-pinch 4.4.0, lz-string 1.5.0, fastest-levenshtein 1.0.16, html-to-image 1.11.13, three 0.186.x, @react-three/fiber 9.8.2, @react-three/drei 10.x, react-3d-mockups 0.2.0, vitest 5.1.2. A newer patch is fine only if peer ranges still match; `three` must stay below 0.187 for react-3d-mockups.
5. Fonts are confirmed in next 16.5.3's `next/font/google` data (`FRONTEND_SPEC.md` 4.2): import `Big_Shoulders_Stencil`, `Atkinson_Hyperlegible_Next` and `Atkinson_Hyperlegible_Mono` directly.

## 2. Build sequence

1. **Scaffold.** `npx create-next-app@latest` with TypeScript, Tailwind, App Router, npm. Add the `@theme` tokens from `FRONTEND_SPEC.md` 4.1, the fonts, the grain layer and the icon set (4.5). Add `.env.example` and git-ignore `.env*`.
2. **Lists.** Write `scripts/parse_pan.py` (pdfplumber 0.11.11) against the PAN HHP list December 2024 PDF; output `data/pan-hhp-2024.json` with CAS, name and criteria flags; assert the row count equals the PDF's last row number. Write `scripts/parse_who.py` against the WHO 2019 PDF; output `data/who-2019.json` (classes Ia, Ib, II, III, U, O with page references) and stop if a class disagrees with the book's index. Hand-enter `data/nafdac-bans.json` with all 15 banned actives and dates exactly as listed in `FRONTEND_SPEC.md` section 12, each with its NAFDAC source URL. Store the four household-only reclassifications (from 1 January 2027) as data with no verdict effect. Never add an unsourced row.
3. **Rules.** `lib/rules/verdict.ts` (R1 to R4) and `lib/rules/match.ts` (normalise case and salt names such as "paraquat dichloride" to "paraquat", aliases, Levenshtein ≤ 2 for names of 6 letters or more). Tests for every sample's expected verdict.
4. **Samples.** Draw the four sample labels as SVG with the sample banner, export PNG to `public/samples/`. Assert in tests that glyphosate is PAN row 191 and that azoxystrobin is absent from the parsed PAN data, as sourced in `FRONTEND_SPEC.md` section 12. Add the Commons photo with its credit.
5. **Read route.** `app/api/read/route.ts`: accept the resized image, call Adaption with the image as base64 `image_url`, request one JSON object, validate it in `lib/read/parse.ts`, stream NDJSON events (`APP_BLUEPRINT.md` 5.1), 30 s timeout, AbortController. Run the model test: both `gemma-4-31b-it` and `qwen3.5-397b` on the private official label PDFs (rendered to images) and the samples; record which read the ingredient lines correctly; set `ADAPTION_MODEL` to the winner. Done on 2026-12-25: the winner is `gemma-4-31b-it` (results in `APP_BLUEPRINT.md` section 6). Leave a few seconds between test readings, because Adaption limits how many it takes each minute.
6. **Check app.** `/check` Idle, Reading (shimmer lines, live region), Confirm (editable rows, datalist, `Check this` marks), Slip (docket, stamp beat, date rail, ledger, evidence tag), the client resize (2048 px, JPEG 0.85), step in the URL, `sessionStorage` for edits, request ids.
7. **Sheets and sharing.** Samples sheet, Photo sheet with react-zoom-pan-pinch and + − Reset, Web Share with copy fallback, `/slip/[code]` with lz-string, print stylesheet.
8. **Sources page.** Ledger tables, rules in plain words, limits, image credits.
9. **Landing.** Install the five ReactDrops components from `https://reactdrops.dev/r/<name>.json` and Systaliko `animated-menu` from `https://systaliko-ui.vercel.app/r/animated-menu.json` with the shadcn CLI; read every file and keep the licence headers (the CLI drops each file's top comment, so put the licence and font notices back from the registry files); configure to tokens only. Build Nav, Hero (Refracted Text once, Topographic Flow over grain, example docket beside the headline and never over it, Fan Gallery), Why (`20`, uncovered whole, never counted), How it works (sticky stage on computers and phones, lazy react-3d-mockups phone showing the docket states, still images fallback), Checks (SVG capability map plus list), Closing (Chromatic Button), Footer (big wordmark). Then add the scroll motion from `FRONTEND_SPEC.md` 7.3, one motion idea for each section from the hero to the footer, and make the phone turn with the scroll in both directions, by mouse, by finger and by its two buttons (`FRONTEND_SPEC.md` 6.1.4).
10. **Mockups.** In `mockups/`, render the angled 3D phone with real Playwright captures of `/check` at 390 × 844, taken from a real reading on the live site, for the Devpost gallery and the How it works stills. React 3D Mockups only; retry until it works.
11. **Deploy.** Vercel Hobby, environment variables set, production build grepped for the key prefix, public URL recorded.

## 3. Test and acceptance matrix

- **Rules:** every sample and the Commons photo reach their expected verdict; the third verdict text is exactly `NOT ON THE LISTS`; unmatched names never change the verdict; every verdict row has a source.
- **Reading:** a malformed model reply produces `unreadable`; a non-label photo produces `not_label`; a 30 s stall produces the service error with the photo kept; Cancel aborts; a busy reply is tried again after the wait Adaption asks for; a complete reading survives a stream that breaks at its end.
- **Privacy:** no photo bytes in logs, storage or the slip code; the key absent from the client bundle.
- **UI:** keyboard-only run of Check, Confirm, Slip, Share and Samples; 360 × 640 with no horizontal overflow; the stamp inside the edge at ≤ 380 px; reduced motion removes every transform listed in `FRONTEND_SPEC.md` 7.3; the shimmer stops when each field arrives; contrast measured on all verdict pairs; Opera Mini notice shows without JavaScript.
- **Hero:** at 1024, 1100, 1180, 1280, 1366, 1440, 1536, 1920 and 2560 px wide, the example docket never covers the headline, at rest or while scrolling.
- **Landing motion:** every reveal has arrived by the time the footer is reached; the phone turns down the page and back up it; mouse drag, finger drag, both buttons and the keyboard turn it; a vertical swipe on the phone scrolls the page; it eases home on the next scroll; with reduced motion, without JavaScript and in print nothing is hidden or shifted; layout shift stays under 0.1.
- **Landing performance:** no 3D code requested until How it works is near; none at all without WebGL2, with reduced motion, with data saver or on a slow phone; the phone's canvas draws nothing at rest; Topographic Flow paused when hidden.
- **Live proof:** one real run on the deployed URL with the Commons paraquat photo returning `BANNED` with the NAFDAC date and source.

## 4. Sponsor prizes

- **Adaption (two $100 prizes):** Adaption is the only AI provider; describe the model test and the reading pipeline in the submission.
- **Prelint ($100):** install Prelint on the repo with code FORGEDEC26, open pull requests while building, screenshot the best catch and post it on X or LinkedIn tagging Prelint before 27 December, 12:00 PM ET. Status on 2026-12-26: installed on this repository only, code redeemed; pull requests #1 (tests from two real phone scans) and #2 (the verdict sentence names every deciding ingredient) were reviewed and approved with no findings, then merged. Its decision review was skipped because no decisions are recorded in Prelint. The post is the user's.
- **Vixentio ($100):** run the build with several coding agents in Vixentio and document how they split the work. Status on 2026-12-26: not done. The build was made without Vixentio, so this prize is not claimed.

## 5. Submission checklist

- Public GitHub repo with a clear README (problem, users, how AI is used, impact, what was built during the event, credits including CC BY 2.0 attribution and the ReactDrops licence notice).
- Demo video of 3 minutes or less on YouTube: a real paraquat photo stamped `BANNED`, the confirm step, a hazardous sample, sharing a slip, the sources page.
- Devpost description, track AI for Social Good, screenshots and the 3D mockup images, deployment link.
- Submit before 27 December 2026, 12:00 PM ET (6:00 PM Lagos).

## 6. Blockers to disclose rather than paper over

- Adaption key missing or a model unavailable. (Resolved on 2026-12-25: the key is in Vercel and the model is live.)
- A list fact that cannot be sourced.
- A registry component or font that will not install as specified: retry and fix; report only a specific blocker.
- Any requirement that cannot be implemented: say so and ask the user. Never mock it.
