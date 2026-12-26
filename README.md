# Pestle

Photograph a pesticide label. Pestle reads the active ingredients, you confirm them, and it stamps a verdict on an inspection slip: **BANNED**, **HIGHLY HAZARDOUS** or **NOT ON THE LISTS**, with the source of every claim.

Built for ForgeHacks December 2026, AI for Social Good track.

![The three steps of Pestle on a phone: reading a label, confirming the ingredients and a slip stamped banned](mockups/gallery/pestle-three-steps.png)

## The problem

Nigeria has banned a list of pesticide ingredients, but the bottles can still be found on shelves. The Paraquat Watch Nigeria Project reported 20 banned paraquat products on sale across 19 shops in May and June 2026, after the ban took effect (figures as reported by iGrow News). A ban names an ingredient, while a shop sells a brand, so a buyer has to find the active ingredient on the label and know whether it is on a list.

## Who it is for

Farmers and agro-dealers in Nigeria, on a phone, before they buy or stock a product.

## How it uses AI

1. The photo is resized on the phone and sent to a vision model on **Adaption** (`gemma-4-31b-it`), the only AI provider Pestle uses. If Adaption is busy, Pestle waits and asks again.
2. The model returns the product name, active ingredients, amounts, NAFDAC number and dates as one JSON object. Pestle checks each field as it streams in. A malformed reply becomes "unreadable", never a guess.
3. The user confirms or corrects the ingredients. Nothing is judged before that.
4. The verdict is **not** made by AI. Plain, tested rules compare the confirmed names with three published lists.

## The rules

- The worst ingredient decides. A NAFDAC ban reads Banned. A PAN listing or WHO class Ia or Ib reads Highly hazardous.
- Banned means banned, whatever the manufacture date.
- The user confirms the ingredients before any verdict.
- The NAFDAC number is shown as read, not verified.

Pestle cannot confirm that a product is registered, genuine or safe to use. "Not on the lists" is not a statement of safety.

## The lists

| List | Edition | Publisher |
|---|---|---|
| Banned active ingredients | [Press release of 2 May 2023](https://nafdac.gov.ng/revised-press-release-by-dg-on-the-ban-phase-out-and-reclassification-of-pesticides/) and [later notice](https://nafdac.gov.ng/?p=7401) | NAFDAC |
| Highly Hazardous Pesticides | [December 2024](https://www.pan-uk.org/site/wp-content/uploads/PAN_HHP_List_2024.pdf) | PAN International |
| Classification of Pesticides by Hazard | [2019](https://iris.who.int/handle/10665/332193) | World Health Organization |

Every row in `data/` carries its source address, edition and the day it was copied. `scripts/parse_pan.py` and `scripts/parse_who.py` rebuild the PAN and WHO files from the published PDFs, and stop if a check inside the document does not add up.

## Privacy

Photos are not stored: not on disk, in a database or in logs. Adaption is asked not to store the request. A shared slip carries the results in its link and never the photo.

## Run it

You need Node.js 22 or later.

```bash
npm install
cp .env.example .env.local   # then fill in the two values
npm run dev
```

| Variable | What it is |
|---|---|
| `ADAPTION_API_KEY` | Your Adaption key. It is used only on the server. |
| `ADAPTION_MODEL` | The model that reads labels. Pestle runs on `gemma-4-31b-it`, chosen by testing it against `qwen3.5-397b`. |

Without them the app runs, but reading a label ends in "Can't reach the checker right now."

```bash
npm test             # rules, matching, slip links, dates, reply parsing, the read route, the phone's turn and two real phone scans
npm run typecheck
npm run build
npm run model-test   # calls Adaption with both candidate models, and needs the key
```

The landing page moves with the scroll, and its 3D phone can be turned by dragging it or with the two buttons under it. With reduced motion, data saver, a slow phone or no WebGL2, still images of the same phone take its place.

`mockups/capture.mjs` and `mockups/render.mjs` make the phone images with Playwright and React 3D Mockups. The captures come from a real reading of the sample label by the live app, held half way for the first picture. The verdict in them comes from the app's own rules.

## What was built during the event

The app and its design, the parsed lists, the four sample labels, the rules and tests, and the mockups were all made for ForgeHacks December 2026.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Motion, three.js, React Three Fiber, react-zoom-pan-pinch, lz-string, fastest-levenshtein and html-to-image.

## Credits

- **Photo:** [Bottle of Paraquat as pesticide, at Changhua](https://commons.wikimedia.org/wiki/File:Bottle_of_Paraquat_as_pesticide,_at_Changhua_20110829.jpg) by Lordcolus, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), shown at a smaller size.
- **Sample labels:** drawn for this demo. They are not real products.
- **ReactDrops:** Soap Bubble, Refracted Text, Topographic Flow, Fan Gallery and Chromatic Button, used under the ReactDrops Component License. The full text is in [`components/reactdrops/LICENSE.txt`](components/reactdrops/LICENSE.txt) and at the top of every component file. These components are part of this app and are not offered for reuse on their own. Get them from [reactdrops.dev](https://reactdrops.dev).
- **Systaliko UI:** animated menu, MIT.
- **React 3D Mockups:** MIT.
- **Fonts:** Big Shoulders Stencil, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono, SIL Open Font License. Refracted Text bundles Librestile Extended Bold by ocelothe2k1, SIL Open Font License, with its notice in `components/reactdrops/refracted-text.css`.
- **WHO classification:** [CC BY-NC-SA 3.0 IGO](https://creativecommons.org/licenses/by-nc-sa/3.0/igo/). Pestle is not endorsed by WHO.
- **PAN list:** copyright PAN International. Pestle repeats facts from it and links to the original.
