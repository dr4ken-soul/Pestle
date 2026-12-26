# Pestle: Frontend Specification

> **APPROVED by the user on 2026-12-24.** Gates 0 to 9 are closed. Every value below was approved
> by the user, delegated by the user and confirmed back, or is marked otherwise. Read `CLAUDE.md`
> before building and follow `BUILD_GUIDE.md` for the order.
>
> Statement types: **[U]** user-provided or user-approved · **[D]** delegated to Claude and
> confirmed by the user · **[R]** research-backed (source and date given). No proposed or
> assumed values remain.
>
> **Revised on 2026-12-24 at the user's request:** scroll motion from the hero to the footer, and a 3D phone
> that turns with the scroll and by hand. The new values are in 6.1 and 7.3 and replace the earlier still rules.

## 1. Metadata

- **Project:** Pestle. **Date:** 2026-12-24. **Status:** Approved.
- **Event:** ForgeHacks December 2026, AI for Social Good track. Submission deadline 27 December 2026, 12:00 PM ET (6:00 PM Lagos). **[R]** forgehacks-december-2026.devpost.com/rules, read 2026-12-24
- **Target:** responsive web app, mobile-first, with a separate landing page. **[U]**
- **Repository:** `github.com/dr4ken-soul/Pestle`, branch `main`, public, created by the user. **[U]**
- **Out of scope:** accounts, any storage of photos, native apps, an installable PWA, local-language interface copy, protective-equipment advice. **[U]**

### Decision ledger (summary; every gate)

| Gate | Decision | Type |
|---|---|---|
| 0 | Fingerprint: inspection slip, verdict word as focal point, label photo as the only image | U |
| 0 | Direction: B Slip with A's evidence pane (matched text highlighted, no positional boxes) | U |
| 0 | Dials: DESIGN_VARIANCE 8 (off-axis slip, bold stamp), MOTION_INTENSITY 7 (raised from 5 with the scroll motion), VISUAL_DENSITY 8 (airy verdict, dense evidence) | U |
| 0 | Motion set: slip assembles on real events, row to photo highlight travel, date slides against ban date, stamp beat | U |
| 0 (revised) | Landing motion set: every section has one motion idea tied to the scroll (6.1, 7.3) | U |
| 1 | Audience: smallholder farmers and agro-dealers in Nigeria, at the point of sale or before spraying, outdoors on low-end Android with paid data | U |
| 1 | Task: check one product. Most important action: Check a label | U |
| 1 | Success: the verdict and its source before buying; no invented figures | U |
| 1 | Supporting users: workers checking several products, sharing the slip, judges trying samples | U |
| 1 | Rules R1 to R4 (section 2) | D |
| 1 | Guidance: hazard class meaning only; no equipment advice | U |
| 1 | Proof: Commons CC BY 2.0 paraquat photo plus sample labels made by us; official label PDFs private for testing only | D |
| 1 | Photos are not stored; shared slips carry results only | D |
| 1 | Language: English only, Nigerian date format | U |
| 2 | Responsive web app, touch first with native camera picker, 360 × 640 to 1440, browsers as listed, WCAG 2.2 AA with 7:1 verdict contrast | U |
| 2 | Photo resize: 2048 px long edge, JPEG quality 0.85 | D |
| 3 | Name: Pestle | U |
| 3 (revised) | Separate landing page. Routes `/`, `/check`, `/slip/[code]`, `/sources` | U |
| 3 | Landing order: Nav, Hero, Why it matters, How it works, What Pestle checks, Closing action, Footer | U |
| 3 | Check screens: Reading (workbench), Confirm (guided step), Slip (main surface), Samples (bottom sheet) | U |
| 3 | All copy written by Claude for approval | U |
| 4 | Six flows: Check, Confirm, Slip, Share, Open a shared slip, Try a sample | U |
| 4 | Failure, gesture, sheet, state, duplicate and refresh contracts (section 7) | U |
| 5 | Docket with a date rail inside the slip | U |
| 5 | Signature: the tilted verdict stamp breaking the slip edge | D |
| 6 | Big Shoulders Stencil, Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono; paper and ink tokens; shape, density, layering; motion table; reduced motion | U |
| 6 | Icons: hand-authored inline SVG only | D |
| 7 | Typeset wordmark and typeset "P" favicon; Commons photo credited; acceptable sources CC BY, CC BY-SA, CC0, licensed stock | U |
| 7 | Sample label artwork made by us, marked as samples | D |
| 7 | 3D angled mockups with real captures | U |
| 7 | Mockup tool React 3D Mockups, no alternative | D |
| Landing | Nav: Soap Bubble glass bar (desktop) with Systaliko animated menu (mobile) | U |
| Landing | Nav style frosted glass turning paper after the hero; hero type Refracted Text single pass; hero background Topographic Flow contours over paper grain | D |
| Landing | Hero: scene-setting, real example docket beside the headline and never over it (changed at the user's request on 2026-12-24), Fan Gallery of sample labels | U |
| Landing | Why it matters: giant stencil figure | U |
| Landing | Why on ink; How it works scroll-led pinned docket on paper grain; What Pestle checks capability map on paper-2; Closing Chromatic Button on stencil block over ink | D |
| Landing | Footer big stencil wordmark on ink; check screens paper-2 grain; `/sources` ledger tables; shared slip as check screens, plain paper in print | D |
| Landing | App top bar frosted glass | U |
| Landing | 3D phone inside How it works; also gallery images from a separate `mockups/` folder | U + D |
| Landing (revised) | The 3D phone turns sideways as the page scrolls down, turns back as it scrolls up, and can be turned by hand, on computers and on phones | U |
| Landing (revised) | Which movement each section gets, its values and its still path | D |
| 8 | Next.js 16.5.3, React 19.3.1, TypeScript 7.1.2, npm, Tailwind 4.3.5, motion 15.0.3, listed dependencies, Adaption REST, model test, Vercel Hobby, Prelint, Vixentio, Playwright CLI, ReactDrops components, Systaliko animated-menu, shadcn CLI, react-3d-mockups | U |

Nothing is deferred and no fact is left open. Every sourced fact is listed in section 12.

## 2. Product and user task

- **Purpose:** photograph a pesticide label and learn, before buying, whether its active ingredients are banned in Nigeria or highly hazardous, with the source of every claim. **[U]**
- **Problem evidence:** NAFDAC banned paraquat, chlorpyrifos and atrazine with effect from 1 January 2024, 1 November 2024 and 1 January 2025, and all phase-out periods ended on 1 January 2026. A 2026 survey documented 20 paraquat products on sale across 19 outlets in May and June 2026. **[R]** nafdac.gov.ng/?p=7401; thisdaylive.com, 12 October 2026; Paraquat Watch Nigeria report via igrownews.com, read 2026-12-24
- **Primary user:** smallholder farmer or agro-dealer in Nigeria at a market stall or on a farm, outdoors, on a low-end Android phone with paid data. **[U]**
- **Primary action:** **Check a label**. **[U]**
- **Success:** the user sees a verdict for every active ingredient, with its source, before buying. **[U]**

### Business rules **[D]**

- **R1** The worst ingredient decides the verdict: Banned, then Highly hazardous (PAN HHP list or WHO class Ia or Ib), then **Not on the lists**. The third verdict is never worded "Permitted" or "Safe".
- **R2** A banned ingredient means Banned regardless of manufacture date. The date is shown as evidence on the date rail.
- **R3** The user confirms or corrects extracted ingredients before the verdict.
- **R4** The NAFDAC registration number is shown "as read, not verified".
- **Guidance:** only the meaning of the WHO hazard class is shown. No equipment or handling advice. **[U]**

### Fingerprint **[U]**

```text
User and task:        buyer at a market stall; needs a trustworthy verdict in seconds
Metaphor:             an inspection docket stamped by an inspector
Composition:          off-axis docket; verdict stamp tilted and crossing the docket edge
Information rhythm:   airy verdict zone; dense evidence ledger beneath
Image role:           the user's own label photo is the only photograph
Type character:       stencil stamp, hyperlegible body, mono for every code and number
Interaction signature: tap an ingredient row and the text it was read from lights up in the photo
Motion character:     docket assembles from real events; one stamp beat; date slides on the rail;
                      the landing is painted, drawn and stamped as it is scrolled
Constraints:          no stored photos, no invented figures, outdoor glare, paid data
```

### Journey

```text
/ landing → Check a label or a sample card → /check
  → Take or choose a photo → resize on device → Reading (docket fills as fields arrive)
  → Confirm (edit ingredients) → Checking → Slip (stamp lands, rail, ledger)
      ↘ unreadable / not a label / service error / offline → named state + recovery
  → Share slip → /slip/[code] (results only)   → Check another → /check
```

### Routes

| Route | Entry | Direct link | Back | State kept |
|---|---|---|---|---|
| `/` | public | yes | normal | scroll |
| `/check` | public | yes; `?step=reading|confirm|slip` | steps are history entries | photo in memory; confirm edits in `sessionStorage` |
| `/check?sample=<id>` | sample card | yes | normal | as above |
| `/slip/[code]` | shared link | yes | normal | everything is in the code |
| `/sources` | public | yes; `#nafdac`, `#pan` and `#who`, one anchor per list | normal | anchor |

## 3. Creative direction

- **Concept:** an inspection docket for what you spray. **[U]**
- **Signature:** the tilted verdict stamp breaking the docket's right edge. **[D]**
- **Distinctiveness check, monochrome and imagery hidden:** the result reads as a stamped docket with a date rail and a ruled ledger. There is no card grid, no left-copy right-art hero, no testimonial band and no pricing table.
- **Page rhythm (landing):** loud hero (contours, light pass, fanned labels, glass bar) → quiet ink band whose one figure is uncovered (Why) → product on a phone that turns with the scroll (How) → paper-2 map that draws itself (Checks) → ink finale with one spectral button (Closing and Footer).
- **Avoid:** farm stock photos, skull icons, hazard tape, gradients outside the Chromatic Button, any count-up of the sourced figure, emoji.

## 4. Design system

### 4.1 Tokens **[U]** (Gate 6)

```css
/* app/globals.css, Tailwind 4 */
@import "tailwindcss";

@theme {
  --color-paper:   #F4EFE4;
  --color-paper-2: #EAE2D0;
  --color-ink:     #1A1712;
  --color-ink-soft:#4A443A;
  --color-ink-muted:#5E584C;
  --color-rule:    rgb(26 23 18 / 0.18);
  --color-banned:  #86130C;
  --color-hazard:  #663800;
  --color-clear:   #164A2C;
  --color-focus:   #1D47AD;

  --font-stamp: var(--font-big-shoulders-stencil), "Arial Narrow", sans-serif;
  --font-body:  var(--font-atkinson-next), system-ui, sans-serif;
  --font-mono:  var(--font-atkinson-mono), ui-monospace, monospace;

  --spacing: 4px;               /* 4 px grid: p-1 = 4 px, p-2 = 8 px ... */
  --radius-btn: 2px;
  --radius-sheet: 12px;

  --ease-out-soft: cubic-bezier(.16,1,.3,1);
  --ease-in-out-soft: cubic-bezier(.65,0,.35,1);
}
```

Measured contrast (WCAG formula, 2026-12-24): ink 15.6:1 on paper and 13.9:1 on paper-2; ink-soft 8.4 / 7.5; ink-muted 6.2 / 5.5; banned 8.7 / 7.7; hazard 8.6 / 7.6; clear 8.9 / 8.0; focus 7.2 / 6.4; paper on ink 15.6. Every verdict colour clears the approved 7:1 target on both surfaces.

### 4.2 Type **[U]**

Fonts load with `next/font/google` (`Big_Shoulders_Stencil` with `wght` and `opsz` axes, `Atkinson_Hyperlegible_Next` and `Atkinson_Hyperlegible_Mono` with `wght`), `display: "swap"`, subset `latin`. All three are OFL **[R]** google/fonts METADATA.pb, read 2026-12-24. All three are in the `next/font/google` font data shipped with next 16.5.3 (Big Shoulders Stencil with `wght` 100–900 and `opsz` 10–72; both Atkinson families with `wght` 200–800; subset `latin` available) **[R]** `next@16.5.3` package, `dist/compiled/@next/font/dist/google/font-data.json`, read 2026-12-24.

| Role | Classes |
|---|---|
| Hero headline | `font-stamp font-extrabold uppercase leading-[0.86] tracking-[-0.01em] text-[56px] sm:text-[88px] lg:text-[144px]` |
| Giant figure | `font-stamp font-black leading-[0.8] text-[160px] sm:text-[240px] lg:text-[320px]` |
| Section heading (H2) | `font-stamp font-bold uppercase leading-[0.95] text-[40px] lg:text-[64px]` |
| Verdict stamp word | `font-stamp font-black uppercase leading-[0.9] tracking-[0.02em] text-[36px] @min-[341px]:text-[40px] @min-[520px]:text-[52px]` (container queries on the docket's own width, see 6.2.3) |
| Screen title (H1 in app) | `font-stamp font-bold uppercase leading-[0.95] text-[32px] sm:text-[40px]` |
| Body | `font-body text-[17px] leading-[1.55] text-ink-soft` |
| Body strong | `font-body font-semibold text-[17px] leading-[1.5] text-ink` |
| Small | `font-body text-[14px] leading-[1.5] text-ink-muted` |
| Label | `font-body font-semibold text-[13px] uppercase tracking-[0.08em] text-ink-muted` |
| Data | `font-mono text-[15px] leading-[1.4] tabular-nums text-ink` |
| Wordmark (nav) | `font-stamp font-black uppercase text-[22px] tracking-[0.04em] text-ink` |
| Footer wordmark | `font-stamp font-black uppercase leading-[0.8] text-[22vw] text-paper/90` |

### 4.3 Shared recipes **[U]**

| Element | Classes |
|---|---|
| Page (landing) | `relative min-h-dvh bg-paper text-ink antialiased` |
| Page (app) | `relative min-h-dvh bg-paper-2 text-ink antialiased` + grain layer |
| Shell | `mx-auto w-full max-w-[1200px] px-5 sm:px-8` |
| Primary button | `inline-flex h-12 min-w-11 items-center justify-center gap-2 rounded-[2px] bg-ink px-5 font-body text-[16px] font-semibold text-paper transition-colors duration-100 hover:bg-[#2B2620] active:bg-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:bg-ink-muted disabled:text-paper-2` |
| Secondary button | `inline-flex h-12 items-center justify-center gap-2 rounded-[2px] border-2 border-ink px-5 font-body text-[16px] font-semibold text-ink transition-colors duration-100 hover:bg-paper-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:border-ink-muted disabled:text-ink-muted` |
| Text link | `font-body font-semibold text-ink underline decoration-2 underline-offset-4 hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus` |
| Input | `h-12 w-full rounded-[2px] border-2 border-ink/40 bg-paper px-3 font-body text-[17px] text-ink placeholder:text-ink-muted focus-visible:border-ink focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-focus aria-[invalid=true]:border-banned` |
| Hairline | `h-px w-full bg-rule` |
| Ledger row | `grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 border-b border-rule py-3` |
| Docket | see 6.2.3 |

The `#2B2620` hover tone is a documented one-off ink lift, the only literal colour outside the token set.

### 4.4 Grain layer **[U]**

A single fixed SVG noise layer: `pointer-events-none fixed inset-0 z-0 opacity-[0.035] mix-blend-multiply` with an inline `<svg>` using `<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>` sized 240 × 240 and tiled through `background-image: url("data:image/svg+xml,...")`. It is static, does not move and carries no meaning. Used on `/` (hero, How it works) and all app screens.

### 4.5 Icons **[D]**

Hand-authored inline SVG only. Stroke 1.75 px, `stroke-linecap="square"`, `stroke-linejoin="miter"`, `currentColor`, 24 × 24 view box drawn at 20 or 24 px. Set: `camera`, `back`, `close`, `share`, `plus`, `minus`, `alert`, `check`, `menu`, `turn-left`, `turn-right`, plus three verdict glyphs (`banned`: a circle with a diagonal bar; `hazard`: a triangle with a bar; `clear`: a square with a tick). Icon-only controls carry `aria-label`; decorative icons carry `aria-hidden="true"`. No icon package, no emoji, no typed symbols.

### 4.6 Brand **[U]**

- Wordmark: the text `PESTLE` set in Big Shoulders Stencil black (`Wordmark` recipe). No drawn symbol.
- Favicon: a typeset `P` in Big Shoulders Stencil black, paper on an ink square, exported at 32, 180 (apple-icon) and 512 px from the font itself. The user approved this typeset mark at Gate 7.

### 4.7 Layer order **[U]**

`z-0` grain and contour canvas · `z-10` content, docket and the pinned phone stage on phones · `z-20` verdict stamp overlapping the docket edge · `z-30` sticky top bar and glass nav · `z-40` sheet backdrop · `z-50` sheets and the mobile animated menu · `z-60` "Link copied" status · `z-70` offline strip. One sheet at a time; opening a second replaces the first.

## 5. Screens

```text
Pestle
├── /               Landing: Nav, Hero, Why it matters, How it works, What Pestle checks, Closing, Footer
├── /check          App: Idle → Reading → Confirm → Slip; Samples sheet; Photo sheet (phones)
├── /slip/[code]    Shared slip, results only
└── /sources        Ledger tables of the three lists, method and limits
```

| Screen or section | Purpose | Primary action | Recipe |
|---|---|---|---|
| Landing nav | orient, reach the app | Check a label | Soap Bubble glass bar + Systaliko animated menu |
| Hero | promise and proof | Check a label | Scene-setting (1) + ReactDrops Fan Gallery |
| Why it matters | why it is urgent | none | Metrics as evidence (10), one sourced figure |
| How it works | show the product working | none, the phone can be turned | Scroll-led narrative (14) inside a 3D phone |
| What Pestle checks | what is compared | See sources | Capability map (9) |
| Closing | final step | Check a label | Closing action (16) + Chromatic Button |
| Footer | credits, limits, links | none | Big stencil wordmark footer |
| Check: Idle | start | Take or choose a photo | Task workbench (17) |
| Check: Reading | show real progress | Cancel | Task workbench (17) |
| Check: Confirm | correct the reading | Check these | Guided step (20) |
| Check: Slip | verdict and evidence | Share slip | Task workbench (17) + bottom sheet (24) |
| Samples | try without a product | pick a sample | Bottom sheet (24) |
| `/slip/[code]` | read a shared result | Check a label | Same docket |
| `/sources` | show the evidence base | none | Ledger reference tables |

## 6. Screen specifications

### 6.1 Landing `/`

#### 6.1.1 Nav **[U]**

- **Desktop (≥ 1024 px):** ReactDrops Soap Bubble system rendering one glass surface that holds the wordmark (link to `/`), the links `How it works` (`#how`), `What it checks` (`#checks`), `Sources` (`/sources`) and the primary button `Check a label` (`/check`). Container `fixed inset-x-0 top-4 z-30 mx-auto flex h-14 w-[min(1120px,calc(100%-2.5rem))] items-center justify-between px-5`. Over the hero the glass is frosted; after the hero leaves the viewport (IntersectionObserver on `#hero`, threshold 0) the bar switches to `bg-paper/95 border border-rule` with the glass effect paused. **[D]**
- **Mobile (< 1024 px):** the same glass bar holds the wordmark, the `Check a label` button (`h-10 px-4`, with its touch area extended to 44 px by a `before` layer) and a menu button (`aria-label="Open menu"`, `aria-expanded`). The menu is the Systaliko `animated-menu`, restyled to tokens: a full-width panel under the bar, `bg-ink text-paper`, links in `font-stamp text-[40px] uppercase leading-[1.1]`, each a 44 px minimum target. It is a disclosure of ordinary links (not a command menu). Escape, the close button, a link activation or an outside tap close it; focus returns to the menu button.
- **Sticky:** yes, at all widths. **[U]**
- **Soap Bubble configuration:** keep the installed component's defaults except tint (`paper`) and text colour (`ink`); preserve every configured `false` and `0`. Its CSS fallback is the same bar in `bg-paper/80 backdrop-blur-md border border-rule`. Reduced motion: the pointer response is off; the bar is static glass.

#### 6.1.2 Hero `#hero` **[U]**

- **Wrapper:** `relative isolate overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28 min-h-[92dvh]`, with no minimum height at `max-height: 640px`.
- **Background (hybrid) [D]:** ReactDrops Topographic Flow canvas, `absolute inset-0 -z-10`, lines in `ink` at 10% opacity on `paper`, seeded once per load; plus the grain layer. Paused when off screen or the tab is hidden; under reduced motion or `navigator.hardwareConcurrency <= 4` it draws one static frame.
- **Layout:** `grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] items-center gap-10`.
- **Headline (lead):** `Know what you spray before you pay` set in the Hero headline recipe, `max-w-[10ch]`, as an `<h1>`. ReactDrops **Refracted Text** draws one light pass across it on first view (once per session, `sessionStorage`), then holds still; the real text stays in the DOM and selectable. Reduced motion: no pass. **[D]**
- **Support line:** `Photograph a pesticide label. Pestle checks every active ingredient against Nigeria's bans and the world's hazard lists, and shows you where each answer comes from.` Body recipe, `mt-6 max-w-[46ch] text-[19px]`.
- **Actions:** `mt-8 flex flex-wrap gap-3`: primary `Check a label` → `/check`; secondary `Try a sample label` → scrolls to the fan and focuses its first card.
- **Right column:** the real **example docket** (section 6.2.3 at 0.86 scale, `rotate-[2deg]`) in its own column (`relative z-10`), 40 px from the headline column and 5% narrower below 1280 px so the stamp stays on screen. **It never covers the headline, the support line or the actions, at rest or while scrolling [U].** Behind it, ReactDrops **Fan Gallery** with the sample label cards (section 6.4) fanned `-translate-x-10 translate-y-8`; the hovered or focused card rises. Activating a card navigates to `/check?sample=<id>`. Caption under the docket: `Example result from a real paraquat bottle. Photo: Lordcolus, CC BY 2.0.` Small recipe, linked to the Commons file page.
- **Mobile:** single column; headline, support line, actions, then the docket at full width with no rotation, then the fan as a horizontal row of three cards (`flex gap-3 overflow-x-auto snap-x`), each a button.
- **Entrance [U]:** the docket slides in from `translateX(24px), opacity 0` to rest over 320 ms `--ease-out-soft`, once per session. The headline does not move.
- **Scroll (≥ 1024 px) [D]:** as the hero leaves, the docket lifts by 72 px and leans 4° the other way while the fan drops by 56 px, so the two part like papers on a desk. Both follow the scroll in each direction. The headline, support line and actions do not move. On phones the row of sample cards rises as it arrives.

#### 6.1.3 Why it matters `#why` **[U]**

- **Wrapper:** `bg-ink text-paper py-24 lg:py-32`.
- **Layout:** `grid lg:grid-cols-[auto_minmax(0,1fr)] items-end gap-8`.
- **Figure:** `20` in the Giant figure recipe, `text-paper`. The number is always the final one. No count-up. **[U]**
- **Sentence:** `banned paraquat products were found on sale across 19 shops in Nigeria in May and June 2026, after the ban took effect.` `font-body text-[22px] lg:text-[28px] leading-[1.35] text-paper max-w-[30ch]`.
- **Source:** `Source: Paraquat Watch Nigeria Project, 2026 report.` Small recipe in `text-paper/70`, linked to ageconsearch.umn.edu/record/404814, followed by `Figures as reported by iGrow News.` linked to igrownews.com/paraquat-watch-nigeria-latest-news/.
- **Motion [D]:** once, on arrival: the figure is uncovered whole from its foot upwards (`lift`), then the sentence and the source rise (`rise`, 120 ms and 200 ms later). The number itself never changes.

#### 6.1.4 How it works `#how` **[U]**

- **Wrapper:** `relative bg-paper` + grain, scroll track `h-[300vh]` on ≥ 1024 px; a sticky stage `sticky top-0 grid h-dvh grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] grid-rows-[1fr_auto_auto_1fr] gap-x-12`, with the heading and the steps in the middle rows of the left column and the phone across all rows of the right.
- **Heading:** `Three steps, one verdict` (H2 recipe).
- **Left column, three steps** as an ordered list, the active step in `text-ink`, the others `text-ink-muted`:
  1. `Photograph the label` · `Take a clear photo of the panel that lists the active ingredients.`
  2. `Confirm what Pestle read` · `Pestle reads the ingredients. You fix anything it got wrong.`
  3. `Read the slip` · `Each ingredient is checked against the lists, with its source beside it.`
- **Right column [D]:** **react-3d-mockups** `Galaxy` device on its own `MockupCanvas` (camera at `[0, 0.3, 7.15]`, 40° field of view, tilted −6° on X) in a stage `h-[min(86dvh,820px)]`, whose live screen is the docket component in its three states. Scroll progress (0 to 1 across the track) maps to the step: 0 to 0.33 photo state, 0.33 to 0.66 confirm state, 0.66 to 1 slip state, with the stamp beat firing once when progress crosses 0.70. The 3D bundle loads with `next/dynamic` only when the section is within one viewport (IntersectionObserver `rootMargin: "100% 0px"`), and only when WebGL2 is available, reduced motion and data saver are off, and the device is not a slow phone (a touch device with 4 or fewer cores, or less than 4 GB of memory).
- **Turning with the scroll [U]:** the phone turns sideways on Y through the section's whole trip up the screen: 72° as it enters, 34° when the stage pins, 0° (facing the reader) half way, −34° when it lets go and −72° as it leaves. Scrolling back up plays the same turn in reverse. The turn follows the scroll through a spring (stiffness 140, damping 26), so it has weight and never jumps.
- **Turning by hand [U]:** the visitor can drag the phone round, without limit, to see its sides and its back, at 0.5° for each pixel. A mouse also tilts it by up to 24° each way. A finger only turns it sideways, because up and down stays with the page (`touch-action: pan-y`). It carries on a little when let go (spring, stiffness 120, damping 22) and stays where the hand left it. Once the page has scrolled by another 3% of the section's trip it eases home the short way round, so the next step is always readable.
- **Turn controls:** under the phone, a row `flex h-14 items-center justify-center gap-2`: an icon button `Turn the phone left`, the hint `Drag the phone to turn it` (Small recipe) and an icon button `Turn the phone right`. Each press turns it 45°. They are the keyboard and single-tap way to do what a drag does. The row is left out where the stills are shown.
- **Rest:** the canvas draws only while the phone turns or its screen changes.
- **Fallback:** a still PNG of the same mockup (rendered from `mockups/`) at each step, swapped by the same progress value; under reduced motion all three steps show stacked with their stills and no pinning.
- **Mobile (< 1024 px) [U]:** the same live phone. It sits in a pinned stage `sticky top-0 z-10 h-[66dvh] border-b border-rule bg-paper pt-20`, and the three steps pass beneath it, each in a `h-[72dvh]` list item whose words hold at `sticky top-[66dvh]` until the next step pushes them on. Page scroll stays native.
- **Mobile fallback:** with reduced motion, data saver, a slow phone or no WebGL2 there is no pinning. Steps stack, each followed by its still mockup image (`w-[min(320px,80vw)]`).

#### 6.1.5 What Pestle checks `#checks` **[U]**

- **Wrapper:** `bg-paper-2 py-24 lg:py-32`.
- **Heading:** `Checked against three public lists`.
- **Capability map:** an inline SVG diagram on the 4 px grid: `Your label` → three stencil-lettered drum panels → `Your verdict, with its source`. Connectors are 1.5 px ink lines with square ends. Panels:
  - `NAFDAC bans` · `Fifteen active ingredients are banned in Nigeria, including paraquat, chlorpyrifos and atrazine. Every phase-out period ended on 1 January 2026.`
  - `PAN list of highly hazardous pesticides` · `December 2024 edition, PAN International.`
  - `WHO hazard classes` · `Recommended Classification of Pesticides by Hazard, 2019 edition.`
- **Text equivalent:** the same content as an ordered list in the DOM; the SVG is `aria-hidden="true"`.
- **Link:** `See every source` → `/sources` (Text link).
- **Mobile:** the map becomes a vertical chain.
- **Motion [D]:** the heading is painted in (`wipe`). On ≥ 1024 px the scroll draws the connectors from the label, through the drums, to the verdict, and `BANNED` is stamped when they reach it (`scale 1.25→1`, 160 ms). Scrolling back up lifts the stamp and draws the lines back. The three descriptions rise, 60 ms apart. On phones each link of the chain rises as it arrives.

#### 6.1.6 Closing `#start` **[U]**

- **Wrapper:** `bg-ink text-paper py-24 lg:py-36 text-center`.
- **Line:** `Check before you buy.` in the H2 recipe at `text-[56px] lg:text-[112px] text-paper`.
- **Button:** ReactDrops **Chromatic Button** labelled `Check a label`, native button semantics, linking to `/check`. Its CSS fallback: the Primary button inverted (`bg-paper text-ink`). Reduced motion: static spectrum.
- **Motion [D]:** the line is painted in (`wipe`). The button is there from the start and never waits for motion.

#### 6.1.7 Footer **[D]**

- **Wrapper:** `bg-ink text-paper border-t border-paper/15 pt-16 pb-10 overflow-hidden`.
- **Links row:** `Check a label`, `Sources`, `Code on GitHub` (`text-paper` Text link variant).
- **Lines** (Small recipe, `text-paper/75`):
  - `Photos are not stored.`
  - `Pestle checks public lists. It cannot confirm that a product is registered, genuine or safe to use. Always follow the label and NAFDAC guidance.`
  - `Example photo: Lordcolus via Wikimedia Commons, CC BY 2.0.`
  - `Built for ForgeHacks December 2026.`
- **Wordmark:** `PESTLE` in the Footer wordmark recipe, `mt-12 -mb-[0.12em] select-none`, `aria-hidden="true"` (the page already names the product).
- **Motion [D]:** the six letters rise into place one after another from 85% below, following the last stretch of the scroll, and sink again on the way back up. Links and lines do not move.

### 6.2 App `/check`

#### 6.2.1 App top bar **[U]**

`sticky top-0 z-30 h-14` frosted glass (`bg-paper/70 backdrop-blur-md border-b border-rule`). Idle: wordmark (link to `/`) and `Sources`. During a step: a Back button (`aria-label="Back"`, back icon) and the step name (`Reading the label`, `Confirm ingredients`, `Your slip`) in the Label recipe. Back uses history; it never discards data silently (section 7).

#### 6.2.2 Idle

- **Title:** `Check a label` (Screen title recipe).
- **Helper:** `Photograph the panel that lists the active ingredients, in good light.`
- **Primary:** `Take or choose a photo`, a `<label>` styled as the Primary button wrapping `<input type="file" accept="image/*" capture="environment" class="sr-only">`.
- **Secondary:** `Try a sample label` opens the Samples sheet.
- **Note:** `Photos are not stored.` (Small recipe).
- **After the camera closes without a photo:** a secondary `Choose a photo from your gallery` appears, the same input without `capture`.
- **Layout:** `mx-auto max-w-[560px] px-5 pt-10 pb-16 flex flex-col gap-4`.

#### 6.2.3 The docket (shared component)

- **Container:** `relative z-10 mx-auto w-full max-w-[560px] bg-paper text-ink lg:ml-[8%]`, its shadow `lg:drop-shadow-[0_18px_20px_rgb(26_23_18/0.22)]`, with a perforated top and bottom edge via `mask-image` (repeating radial circles, 6 px radius every 14 px). The mask sits on a layer behind the content, so the stamp and the tag can cross the edge, and the shadow is drawn as a `drop-shadow` that follows the perforation. Off-axis placement on ≥ 1024 px (`lg:ml-[8%]`). **[U]**
- **Header row:** `flex items-start justify-between gap-4 px-6 pt-8` (top-aligned so the phone thumbnail can sit in it): `INSPECTION SLIP` (Label recipe) and the check date in Data recipe, e.g. `24 Dec 2026`.
- **Evidence tag (photo pane):** desktop: the user's photo as a clipped tag `absolute -right-16 top-10 w-[180px] rotate-[3deg] border-2 border-ink bg-paper p-1` with a `2 px` pin mark. As built it hangs at `top-[236px]`, because at `top-10` it would cover the verdict stamp. Tapping it or a row opens it larger in a side panel `fixed right-8 top-24 w-[min(380px,calc(92vw-640px))]`, narrowed on smaller computers so it never covers the slip. Phones: a thumbnail `size-16` in the header, with the stamp lowered to `top-[108px]` to clear it; the full photo opens in the Photo sheet. On `/slip/[code]` the tag reads `Photo not included`.
- **Verdict zone (airy):** `px-6 pt-10 pb-12` holding the stamp and the subline.
  - **Stamp:** `absolute top-[88px] z-20 rotate-[-4deg] border-[5px] px-4 py-2 font-stamp font-black uppercase leading-[0.9]`, placed `right-3 @min-[341px]:right-[-12px] @min-[520px]:right-[-28px]` and sized `text-[36px] @min-[341px]:text-[40px] @min-[520px]:text-[52px]` coloured by verdict (`border-banned text-banned`, `border-hazard text-hazard`, `border-clear text-clear`), with a subtle ink texture mask at 12%. The stamp crosses the docket's right edge by 28 px. Words: `BANNED`, `HIGHLY HAZARDOUS`, `NOT ON THE LISTS`. On ≤ 380 px the stamp sits inside the edge (`right-3`) and shrinks to `text-[36px]` so it stays readable. From 381 px up to the docket's full width it crosses by 12 px, because the page margin there is 20 px and 28 px would be cut off by the screen. The sizes follow the docket's own width through container queries.
  - **Glyph + word duplicate for assistive tech:** the stamp is the visual; an `<h2>` reads `Verdict: Banned` etc. (visually hidden is not used; the subline names the verdict in words too).
  - **Subline (Body strong):** by verdict:
    - Banned: `<Ingredient> has been banned in Nigeria since <date>.` It names every banned ingredient, earliest ban first; ingredients banned on the same date share the clause (`Diquat dibromide and ametryn have been banned in Nigeria since 1 January 2025.`) and later dates follow (`Paraquat has been banned in Nigeria since 1 January 2024, and atrazine since 1 January 2025.`). Hazardous ingredients in a banned product are left to the ledger.
    - Highly hazardous: `<Ingredient> is on <list name>.` It names every hazardous ingredient: those on the PAN list together (`Deltamethrin and pyrethrins are on the PAN list of highly hazardous pesticides.`), then a clause for each WHO class Ia or Ib ingredient not on the PAN list (`the WHO list of class Ib pesticides`).
    - In both, each ingredient is named once, by the list's name for it, in lower case after the first word unless it starts with an abbreviation such as MCPA, and lists of names are joined with no comma before the last "and". (Changed at the user's request on 2026-12-26, after a real scan named only the first of two hazardous ingredients.)
    - Not on the lists: `None of these ingredients is on the NAFDAC ban list, the PAN list or WHO classes Ia and Ib.` followed by Small: `This does not confirm the product is registered or safe.`
- **Date rail** (only when a manufacture date was read) **[U]**: a vertical rule `w-px bg-ink` at the docket's `24px` text margin, under the subline and as long as its markers, with two markers in Data recipe: `Banned from <ban date of the banned ingredient>` (for example `Banned from 1 Jan 2024` for paraquat) and `Made <date as read>`; the made marker sits below the ban marker when made after the ban, with the label `Made after the ban` in `text-banned`.
- **Product block (dense):** `px-6 py-4 border-t-2 border-ink`: `Product`, `NAFDAC no. <as read>` with Small `As read from the label, not verified.`, `Made <date>` and `Expires <date>` when read.
- **Ledger:** one Ledger row per ingredient: name (Body strong) and amount (Data), then status chips in a wrapping row: NAFDAC status, PAN list, WHO class with its meaning (`Class Ib: Highly hazardous`), CAS number (Data), and a `Source` Text link. Rows are buttons (`aria-pressed` for the selected row) that drive `selectedIngredientId`.
- **Actions:** `px-6 pb-8 pt-6 flex flex-wrap gap-3`: `Share slip` (primary), `Check another` (secondary), `See sources` (Text link).
- **Footnotes:** list editions used: `Checked against: NAFDAC bans in force from 1 Jan 2026 · PAN HHP list Dec 2024 · WHO classification 2019.` Small recipe.

#### 6.2.4 Reading **[U]**

The docket appears empty (header only) and fills line by line as server events arrive: `Product name`, `Active ingredients`, `NAFDAC no.`, `Manufacture date`. Each line shows a 12 px ink tick when filled. Until its field arrives, each line is a skeleton shimmer bar (`h-4 rounded-[2px] bg-gradient-to-r from-paper-2 via-paper to-paper-2 bg-[length:200%_100%] animate-[shimmer_1.4s_linear_infinite]`, keyframes moving `background-position` from 200% to -200%), following the standing rule that loading uses skeleton shimmer, never a spinner. Under reduced motion the bars are static `bg-paper-2`. A Cancel secondary button sits under the docket. Live region (polite) announces `Reading the label`, then each field name as it fills. No spinner and no progress bar: progress is the real lines arriving. The photo sits above on phones (`w-full max-h-[40dvh] object-contain`) and beside on desktop.

#### 6.2.5 Confirm **[U]**

- **Title:** `Is this what the label says?`
- **Helper:** `Fix any ingredient Pestle misread before it is checked.`
- **Rows:** per ingredient, two inputs (`Active ingredient`, `Amount`) in `grid grid-cols-[minmax(0,1fr)_120px_auto] gap-2`, a Remove icon button (`aria-label="Remove <name>"`). Low-confidence fields carry `aria-invalid="false"` but show the marker `Check this` in `text-hazard` with the alert icon. The ingredient input offers suggestions from known names (a native `<datalist>` built from the lists).
- **Actions:** `Add ingredient` (secondary), `Retake photo` (Text link), `Check these` (primary, disabled while checking).

#### 6.2.6 Samples sheet **[U] [D]**

- Bottom sheet `fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] rounded-t-[12px] bg-paper pb-[env(safe-area-inset-bottom)]`, grab handle `mx-auto mt-3 h-1 w-10 bg-ink/30`, title `Sample labels`, note `Samples made for this demo are not real products. One real photo is included.`
- Cards (each a button, a small tagged docket 140 × 180): `Real photo: paraquat bottle, Taiwan` (Commons photo, credit line) and the sample labels in section 6.4. Selecting one closes the sheet and runs the Check flow with that image, marked `Sample` on the slip header.

#### 6.2.7 Photo sheet (phones) **[U]**

The full photo in `react-zoom-pan-pinch` with `+`, `−` and `Reset` buttons (`aria-label` each), the selected ingredient's matched text listed above the photo (`Read as: "<text>"`), and the highlight shown as a 2 px `focus`-coloured underline band over the photo's matched region only when the model returns a text location; otherwise the text equivalent alone. **[U]** Swipe down or Close dismisses.

### 6.3 `/slip/[code]` and `/sources`

- **Shared slip [D]:** app shell, same docket, evidence tag `Photo not included`, an extra line under the header: `Shared result. Checked on <date> against the list editions below.` Below `lg` the line runs the full width and the stamp hangs 36 px below it, so it never covers it; from `lg` the line keeps to 60 % of the slip and the stamp keeps its usual place. Actions: `Check a label` (primary). Print: `@media print` sets `bg-white` page, removes grain, bar and actions, keeps the docket at full width.
- **`/sources` [D]:** landing nav at its solid state; H1 `Sources`; three ledger-styled tables, one per list: `Edition`, `Published by`, `Date`, `Licence`, `What it flags`, `Link`. Then `How Pestle decides` (rules R1 to R4 in plain words), `Limits` (the footer limits line expanded), and `Image credits`.

### 6.4 Sample labels **[D]**

Drawn as simple label artwork by us (SVG exported to PNG for the AI to read), each printed with `SAMPLE LABEL MADE FOR THIS DEMO. NOT A REAL PRODUCT.` across the top:

| id | Name | Active ingredient | Expected verdict |
|---|---|---|---|
| `sample-paraquat` | `Demo Weedclear 200 SL` | Paraquat dichloride 276 g/L (paraquat 200 g/L), made 03/2025 | Banned |
| `sample-atrazine` | `Demo Cornguard 500 SC` | Atrazine 500 g/L | Banned |
| `sample-glyphosate` | `Demo Clearline 360 SL` | Glyphosate 360 g/L | Highly hazardous: glyphosate is row 191 (CAS 1071-83-6) of the PAN HHP list, December 2024; WHO class III **[R]** |
| `sample-clear` | `Demo Leafguard 250 SC` | Azoxystrobin 250 g/L | Not on the lists: not a NAFDAC ban, not on the PAN HHP list December 2024 (listed only as deleted), WHO 2019 Table 5 "unlikely to present acute hazard" (page 49) **[R]** |

Real photo: `commons-paraquat-changhua`, CC BY 2.0, Lordcolus, 29 August 2011. Expected verdict: Banned.

## 7. Interactions, states and motion

### 7.1 Interaction table **[U]**

| Element | Input | Change | Feedback | Reverse | Alternative |
|---|---|---|---|---|---|
| Take or choose a photo | tap, Enter | file chosen → resize → upload | step `reading`, live region | Cancel aborts the request | native file picker |
| Cancel | tap | abort upload or read | back to Idle, photo kept in memory | choose again | keyboard |
| Check these | tap, Enter | ingredients → verdict | step `slip`, stamp beat | Back to Confirm | keyboard |
| Ingredient row | tap, Enter, Space | `selectedIngredientId` | row fill `bg-paper-2`, highlight travel | another row | keyboard |
| Share slip | tap | Web Share API with `/slip/<code>`; desktop copies link | `Link copied` status | none needed | shows link when copy fails |
| Sample card | tap, Enter | run flow with sample | as Check | Close | keyboard |
| Sheet | swipe down, Close, Escape, Back, outside tap | close | sheet slides away | reopen | keyboard |
| Photo | pinch, +, −, Reset | zoom | scale changes | Reset | buttons |
| Mobile menu | tap | open or close | panel reveal | Close, Escape, outside tap | keyboard |
| 3D phone (landing) | drag with a mouse or finger | the phone turns, and tilts with a mouse | it follows the pointer, `cursor-grab` | drag back, or scroll on and it eases home | `Turn the phone left` and `Turn the phone right`, by tap, Enter or Space |

### 7.2 States **[U]**

| Flow | Idle | Working | Success | Error |
|---|---|---|---|---|
| Photo | `Check a label` screen | `Sending your photo` | Reading begins | `Pestle can't use your camera. Choose a photo from your gallery instead, or allow camera access in your browser settings.` |
| Reading | | lines fill as events arrive | Confirm | `We couldn't read this label. Try again with the ingredient panel flat and in good light.` + `Retake photo`; `This doesn't look like a pesticide label.` + `Retake photo` |
| Service | | | | `Can't reach the checker right now.` + `Try again` (photo and edits kept) |
| Confirm | rows | `Checking` (button disabled) | Slip | list failure: `The lists couldn't be loaded, so there is no verdict yet.` + `Try again` |
| Slip | | | three verdicts; partial rows read `We couldn't match this name to any list.` | |
| Share | | | `Link copied` | `Couldn't copy. Here's the link:` + link text |
| Shared slip | | | slip | `This slip link is broken.` + `Check a label` |
| Offline | strip `You're offline. Checking needs a connection.` | | | |
| Refresh mid-check | | | | `Your photo wasn't kept. Please check it again.` + `Carry on with my ingredients` when edits are in `sessionStorage`, which opens Confirm with them |
| Opera Mini | `This browser can't run Pestle. Open the link in Chrome to check a label.` | | | |

### 7.3 Motion contracts **[U]** (read the resolved reduced-motion preference everywhere)

| Motion | Trigger | Values | Timing / easing | Reduced motion |
|---|---|---|---|---|
| Docket entrance (landing hero) | first view, once per session | `translateX 24px→0`, `opacity 0→1` | 320 ms `--ease-out-soft` | appears in place |
| Refracted light pass | first view, once per session | ReactDrops default pass, one cycle | component default | none |
| Slip assembles | each server field event | line `opacity 0→1`, `translateY 4px→0` | 160 ms `--ease-out-soft` | opacity 0→1 in 120 ms |
| Stamp beat (signature) | verdict computed | `scale 1.15→1`, `rotate -8°→-4°`, `opacity 0→1`, then ink mask `opacity .6→1` | 180 ms `--ease-out-soft`, then 120 ms | stamp at −4°, instant |
| Row to photo highlight | row selected | highlight band travels from row to photo region via layout animation; phones: sheet opens first (240 ms) then highlight (280 ms) | 280 ms `--ease-in-out-soft` | highlight appears in place |
| Date slides | slip shown with a made date | made marker `translateY` from the ban marker to its position | 400 ms `--ease-in-out-soft`, 200 ms after stamp | placed directly |
| Sheets | open / close | `translateY 100%→0` / `0→100%`; backdrop `opacity 0→0.4` | 240 ms out-soft / 200 ms | instant |
| Mobile menu | open / close | Systaliko default reveal | component default | instant |
| How it works | scroll progress | step swap on the 3D phone screen; stamp beat at 0.70 | scroll-driven | stacked stills, no pinning |
| Phone turns with the scroll | section's trip up the screen, both ways | `rotateY` 72° → 34° → 0° → −34° → −72° at 0, 0.25, 0.5, 0.75, 1 | scroll-driven through a spring, stiffness 140, damping 26 | stacked stills, no 3D |
| Phone turned by hand | drag, or a turn button | 0.5° per pixel, tilt ±24° (mouse only), 45° per press | follows the pointer; spring, stiffness 120, damping 22, on release and on the way home | stacked stills, no 3D |
| Hero papers part (≥ 1024 px) | hero leaving, both ways | docket `translateY 0→-72px`, `rotate 0→-4°`; fan `translateY 0→56px` | scroll-driven | in place |
| `wipe`: headings painted in | 20% on screen, once | `clip-path inset` from the right edge to open | 560 ms `--ease-out-soft` | in place |
| `lift`: the figure `20` uncovered | 20% on screen, once | `clip-path inset` from the top edge to open | 560 ms `--ease-out-soft` | in place |
| `rise`: text, cards and stills | 20% on screen, once | `opacity 0→1`, `translateY 24px→0` | 400 ms `--ease-out-soft`, 60 to 200 ms apart in a group | in place |
| Checks map draws (≥ 1024 px) | map crossing the screen, both ways | connectors revealed left to right; at 94% the verdict lands, `scale 1.25→1`, `opacity 0→1` | scroll-driven; stamp 160 ms `--ease-out-soft` | complete |
| Footer wordmark | end of the page, both ways | each letter `translateY 85%→0`, 8% of the way apart | scroll-driven | in place |
| Press | pointer down | colour only | 100 ms | same |
| `Link copied` | copy done | `opacity 0→1→0` | 160 ms in, 2 s hold, 160 ms out | instant in and out |

Rules for the landing motion: one idea for each section (papers part, a figure is uncovered, a phone turns, a map is drawn, letters rise); only `transform`, `opacity` and `clip-path` move, so nothing shifts the layout; `Check a label` is never held back; anything already on screen when the page starts is left alone; without JavaScript, in print and with reduced motion every word is there at once. Reveals play once. Scroll-driven motion runs both ways.

Still at all times: the figure in the Why band once uncovered (it never counts), page transitions, top bars, footer links and lines, `/sources`, the ledger text once landed. Nothing loops except the Reading skeleton shimmer, which stops the moment its field arrives and is static under reduced motion. Interruption: a new selection retargets the highlight from its current position; a new check cancels the old one and its animations.

## 8. Responsive

| Context | Layout | Navigation | Must stay visible |
|---|---|---|---|
| 360–479 px | single column; stamp inside the docket edge; fan as a scroll row; How it works pinned 3D phone above its steps, or stacked stills (6.1.4) | glass bar + animated menu | verdict word, ingredient names, Share |
| 480–1023 px | single column, wider gutters | same | same |
| ≥ 1024 px | landing grids; docket off-axis `lg:ml-[8%]`; photo side panel; pinned How it works with 3D phone beside its steps | glass bar with links | docket and photo together |
| Short (`max-height: 640px`) | hero `min-h-0`, Reading photo `max-h-[30dvh]` | same | Primary action |
| 200% zoom / large text | everything reflows to one column; stamp moves inside the edge | same | no clipping |

No horizontal page overflow at 360 px. Horizontal scroll only for the sample fan row on phones, with visible card edges.

## 9. Accessibility **[U]**

WCAG 2.2 AA plus 7:1 for verdict text. Semantic landmarks and one `h1` per route. Visible 3 px `focus` outline on every control. Targets 44 × 44 px minimum. Verdicts always use word plus glyph plus colour. Live regions: polite for reading progress and verdict, assertive only for the offline strip. Sheets are dialogs with focus to the heading and focus return. Decorative canvases, the contour field, the 3D phone and the footer wordmark are `aria-hidden`, with text equivalents present. Turning the phone never needs a drag: two labelled buttons do the same (WCAG 2.5.7). Pinch zoom stays enabled in the browser. The file input keeps a visible label.

## 10. Technical approach **[U]**

| Item | Decision | Licence |
|---|---|---|
| Framework | Next.js 16.5.3 App Router, React 19.3.1, TypeScript 7.1.2, npm | MIT, MIT, Apache-2.0 |
| Styling | Tailwind CSS 4.3.5 with the `@theme` tokens above | MIT |
| Motion | `motion` 15.0.3 for stamp, highlight travel, sheets, landing reveals (`useInView`, in `components/ui/Reveal.tsx`) and scroll-driven motion (`useScroll`, `useTransform`, `useSpring`); CSS for the rest | MIT |
| Registry components | ReactDrops Soap Bubble (needs `html-to-image` 1.11.13), Refracted Text, Topographic Flow, Fan Gallery, Chromatic Button; Systaliko `animated-menu`; installed with the shadcn CLI | ReactDrops Component License 1.0 (notices kept in source); MIT |
| Pinch zoom | `react-zoom-pan-pinch` 4.4.0 | MIT |
| Slip codes | `lz-string` 1.5.0 | MIT |
| Matching | `fastest-levenshtein` 1.0.16 + alias table | MIT |
| 3D phone | `react-3d-mockups` 0.2.0 with `three` 0.186.x, `@react-three/fiber` 9.8.2, `@react-three/drei` 10.x, its `Galaxy` on its `MockupCanvas` inside our own turning group, lazy loaded in How it works; also used in `mockups/` for gallery images | MIT |
| AI | Adaption REST `POST /api/v1/chat/completions`, Bearer key, server only, model `gemma-4-31b-it` (chosen by the model test, `APP_BLUEPRINT.md` section 6) | Adaption terms |
| Tests | `vitest` 5.1.2 | MIT |
| Hosting | Vercel Hobby, route handlers with `maxDuration = 60` | Vercel terms |

## 11. Acceptance criteria

- [ ] A paraquat label (real Commons photo and `sample-paraquat`) returns `BANNED` with the NAFDAC date and its source.
- [ ] `sample-glyphosate` returns `HIGHLY HAZARDOUS` (PAN row 191) and `sample-clear` (azoxystrobin) returns `NOT ON THE LISTS`.
- [ ] The third verdict never reads "Permitted" or "Safe".
- [ ] The user can correct every extracted ingredient before any verdict appears.
- [ ] No verdict renders without a source link per ingredient.
- [ ] No photo leaves the device except in the read request (sent again only when Adaption refuses the first as busy or for its format); nothing is written to any store; shared slips contain results only.
- [ ] The figure `20` renders final with no count-up.
- [ ] The tilted stamp crosses the docket edge at ≥ 381 px and sits inside it at ≤ 380 px without clipping.
- [ ] The landing page loads no 3D code until How it works is near, and none when WebGL2 is missing, reduced motion or data saver is on, or the phone is slow.
- [ ] On every computer width from 1024 px the example docket and the fan cover no hero text or button, at rest and while scrolling, and the stamp stays on screen.
- [ ] Every landing section has its scroll motion from 7.3, and nothing is still hidden once the footer is reached.
- [ ] The phone turns one way on the way down and back on the way up, on computers and phones.
- [ ] The phone can be turned by mouse, finger, buttons and keyboard, a vertical swipe on it still scrolls the page, and it eases home when the page scrolls on.
- [ ] With reduced motion or without JavaScript every word of the landing page is visible at once.
- [ ] Every motion in 7.3 obeys reduced motion.
- [ ] Keyboard-only completion of Check, Confirm, Slip, Share and Samples.
- [ ] No horizontal overflow at 360 px; contrast measured for every verdict pair.
- [ ] Adaption key absent from the client bundle (grep the build output).

## 12. Handoff

- **Sourced facts (researched 2026-12-24, no open items):**
    - **NAFDAC bans (15 actives).** Paraquat from 1 January 2024, chlorpyrifos from 1 November 2024, atrazine from 1 January 2025 (nafdac.gov.ng/?p=7401). Carbofuran, immediate ban, NAFDAC press release of 2 May 2023; store `from: 2023-05-02` with the note `immediate ban announced 2 May 2023`. Clothianidin, diquat dibromide, diquat dichloride and ametryn, product ban 1 January 2025. Anthraquinone, carbendazim, chlorothalonil, oxadiargyl, thiacloprid, methomyl and thiamethoxam, product ban 1 January 2026. Source for the last two groups and carbofuran: nafdac.gov.ng/revised-press-release-by-dg-on-the-ban-phase-out-and-reclassification-of-pesticides/ (released 2 May 2023), confirmed in NAFDAC's 2023 year-end press briefing.
    - **Not a ban, no verdict effect:** fipronil, permethrin, cyfluthrin and amitraz are being reclassified to household use only, with crop-protection products banned from 1 January 2027 (same press release). Store as data; do not change verdicts before that date.
    - **Glyphosate:** PAN HHP list December 2024, row 191; WHO 2019 class III (Table 4, page 44).
    - **Paraquat:** WHO 2019 class II (Table 3, page 36); banned by NAFDAC.
    - **Azoxystrobin (`sample-clear`):** absent from NAFDAC bans and the PAN HHP list; WHO 2019 Table 5, page 49.
    - **Paraquat Watch:** record of the Paraquat Watch Nigeria 2026 Report at ageconsearch.umn.edu/record/404814; the figures (20 products, 19 outlets, May to June 2026) come from the report coverage at igrownews.com/paraquat-watch-nigeria-latest-news/. Link both in the footnote.
- **Checked live on 2026-12-24:** the three fonts in next 16.5.3; the five ReactDrops registry items at `https://reactdrops.dev/r/<name>.json` (`soap-bubble`, `refracted-text`, `topographic-flow`, `fan-gallery`, `chromatic-button`) and Systaliko at `https://systaliko-ui.vercel.app/r/animated-menu.json` all resolve as shadcn registry items. Soap Bubble declares `html-to-image@1.11.13`; animated-menu declares `motion`.
- **ReactDrops Component License 1.0 (read 2026-12-24):** allows use and modification inside personal and commercial end products; forbids redistributing the components as a standalone library, kit, registry or template; requires the licence and third-party notices to stay in source copies. Pestle ships them inside the app only, with notices kept. The shadcn CLI drops the comment block at the top of each file, which holds the licence and, in `refracted-text.css`, the Librestile font's SIL Open Font License, so the notices are put back from the registry files after every install.
- **Landing motion, research behind it (read 2026-12-24) [R]:** reveal once, move `transform` and `opacity`, keep it short, stagger lightly and respect reduced motion (aicssanimations.com/guides/scroll-animation-examples; ogblocks.dev/blog/scroll-animation-examples; thinkitmedia.com/scroll-animations-a-practical-guide-to-engaging-high-performance-motion-on-the-web/); never delay the call to action (landingpageflow.com/blog/best-way-to-use-animation-on-landing-pages); a 3D product driven by scroll position that also turns by drag (github.com/benkimo6i/3d-product-carousel; lightswind.com/blocks/scroll/animated-3dblock04).
- **Risks:** reading accuracy on blurry photos of real products (the model test had one real photo, the rest were drawn labels); the number of readings Adaption allows each minute; GPU cost of stacking Soap Bubble, Topographic Flow and Refracted Text on low-end phones (each has a still path); the 3D phone adds about 240 KB of compressed code on phones that qualify for it, which is why data saver and slow phones keep the stills; react-3d-mockups is version 0.2.0. The Adaption key is in place and the model test is done (2026-12-25), so nothing in the build waits for the user.
- **Order:** see `APP_BLUEPRINT.md` section 12.

## 13. Spec completeness check (run 2026-12-24)

- [x] Every route, section and state in Gates 3 and 4 appears above.
- [x] Each primary action has trigger, outcome, feedback and recovery (7.1, 7.2).
- [x] Data sources, rules and side effects are truthful; every fact the build needs is sourced in 12.
- [x] Copy is written for every screen and state; no em dashes in interface copy.
- [x] Custom visuals list inputs, lifecycle, fallback and reduced motion (6.1, 7.3).
- [x] Important elements carry literal Tailwind classes; shared recipes are defined once (4.3).
- [x] Breakpoints are concrete (8).
- [x] Assets state role, source, licence and fallback (6.1.2, 6.2.6, 6.4).
- [x] Every package has a named job (10).
- [x] The scroll motion and the turning phone agree in 1, 2, 3, 6.1, 7.1, 7.3, 8, 9, 10 and 11 (checked after the revision of 2026-12-24).
- [x] One source of truth drives the slip: `selectedIngredientId` for row, highlight and photo sheet.
- [x] Counts agree: 4 sample labels plus 1 real photo = 5 sample cards; 3 lists everywhere; 3 verdict words everywhere.
- [x] Visual verification at real viewports is assigned to `BUILD_GUIDE.md` section 3 (UI) and runs on the built pages.

---

## COMPLETE IMPLEMENTATION RULE

**This is a command, not advice. Any agent reading this file must follow it.**

Whenever the user says **"build completely"**, it means implementing everything from beginning to end: every requested feature, function, integration, configuration and deployment. This includes actual live integrations, not just local implementations, mockups or partial builds.

Nothing may be skipped, postponed or left unfinished. Complete the implementation, run all possible tests, verify functionality and fix any issues found.

The only acceptable remaining steps are providing `.env` credentials or secrets that require the user's input, and final live testing or confirmation that requires the user's participation.

Never claim a task is complete while any implementation remains unfinished. If genuinely blocked by an external dependency or permission, clearly explain the blocker and what is needed.

**Definition of done:** everything requested is fully built, integrated both locally and live, configured and verified, with nothing outstanding except the explicitly permitted steps above.
