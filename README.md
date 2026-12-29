# Jawhara Al-Shuwaikh — flagship website

React 19 · TypeScript · Vite · GSAP (ScrollTrigger) · Lenis. Bilingual (English / Arabic, full RTL).

**The design.** Every photograph in colour, in the light it was taken in (`TONE` in `src/lib/media.ts` turns the exteriors into black-and-white prints instead). Two beiges (limestone and sand, which is also
the ground of the city plan) and black ink. Gold belongs to the feather mark only. Newsreader for display,
Hanken Grotesk for text, IBM Plex Sans Arabic.

**The finder and the seven.** Directly below a still first screen: say what you need, see which towers offer it, choose one (`docs/CONCEPT.md`, `src/components/Towers.tsx`). Art direction per tower is in `src/data/stages.ts`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check, bundle, then write per-route HTML + sitemap.xml + robots.txt into dist/
npm run preview    # serve dist/ locally
```

Node 20+ is required.

## Configure (`.env`, see `.env.example`)

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Public origin, e.g. `https://www.jawhara.com.kw`. Used for canonical URLs, Open Graph and the sitemap. **Set before deploying.** |
| `VITE_INVENTORY_URL` | Optional. Address of the available units, JSON or CSV (`docs/AVAILABILITY.md`). |
| `VITE_GTM_ID`, `VITE_GA4_ID`, `VITE_GADS_*`, `VITE_META_PIXEL_ID`, `VITE_CLARITY_ID` | Measurement (see Measurement). The company's Tag Manager container is the default in `.github/workflows/pages.yml`; it loads for visitors from our Google ads, and for others only after they agree under "Cookie settings". On GitHub: Settings → Secrets and variables → Actions → **Variables**. |

## Deploy

`dist/` is a static site; any static host works.

* **GitHub Pages (set up)** — `.github/workflows/pages.yml` builds and publishes on every push to `main`.
  In the repository: Settings → Pages → Source: **GitHub Actions**. The build takes
  the address from Settings → Pages: the custom domain (www.jawharatshuwaikh.com) once it is saved there, otherwise
  `https://<owner>.github.io/<repo>/`. After changing the domain, run the workflow again. `VITE_NOINDEX=1` hides the site from search engines.
* **Build variables** — `VITE_BASE` (sub-path the site is served from, default `/`), `VITE_SITE_URL`,
  `VITE_NOINDEX`. Example: `VITE_BASE=/jawhara/ npm run build`.

* **Vercel / Netlify / Cloudflare Pages** — build command `npm run build`, output directory `dist`.
  Every route already has its own `index.html` (`/portfolio/`, `/towers/silk-tower/`, `/ar/...`), so deep links
  work without rewrite rules. Add a catch-all fallback to `/404.html` (or `/index.html`) for unknown URLs.
* **Nginx** — `try_files $uri $uri/ /404.html;` and long-cache `/assets/` and `/media/` (file names are content-stable).

## Where things live

```
media/
  originals/<property>/…        untouched source files extracted from the company profile
  enhanced/<property>/…         AI-restored lossless masters (tools/enhance.py)
  overrides/<id>.(jpg|png|tif)  ← drop better originals here, same id, then `npm run media`
  catalog.json                  hand-written facts per asset: property, how it was identified, alt text (EN/AR), placement
tools/
  finest.py                     the seven tower photographs of the first screen: two restoration networks together (run after natural.py)
  enhance.py                    Real-ESRGAN super-resolution + conservative grade (Python, PyTorch)
  brand.py                      logo → transparent lock-up, mark, alpha mask, icons
  natural.py                    the photographs at twice their size, in their own colours → media/natural
  fonts.py                      the subset display font → src/fonts
  client_photos.py              the photographs supplied by the company, cropped → media/originals
  city_data.py, city_map.py     open map data → public/media/map/plan.svg + src/data/city.json (city_marks.json: landmark and street names)
  cutout.py, riwaq.py           finds each building in its photograph and grades the sky to one common blue → media/graded  (npm run graded)
  silver.py                     the black-and-white prints of every exterior → media/silver  (npm run silver)
  colour.py                     the colour photographs of the tower pages, in the light they were taken in → media/colour
  og.mjs                        link-preview images → public/og  (npm run og)
  brochure.mjs                  a two-page PDF per tower and language → public/brochures  (npm run brochures; run again after changing facts or photographs)
  build-media.mjs               responsive AVIF/WebP + src/data/media.manifest.json  (npm run media)
  postbuild.mjs                 static route documents, sitemap.xml, robots.txt
src/
  data/properties.ts            THE property database (bilingual). Single source of truth.
  data/site.ts                  company name, the WhatsApp number, districts, space types
  data/copy.ts                  all interface + editorial copy, English and Arabic
  data/stages.ts                art direction per tower: the hero, its photographs, the views
  data/media.manifest.json      generated — the only media file the app reads
  lib/motion.tsx                Lenis ⇄ GSAP clock, scoped GSAP hook with cleanup, reduced-motion handling
  lib/reveal.ts                 the motion vocabulary; lib/transition.ts is the page transition
  data/riwaq.ts                 the seven windows: their order and the axis of each tower
  lib/need.ts                   what the visitor is looking for; one store shared by every page, the address bar and the messages
  lib/track.ts                  consent, campaign source and events (see Measurement)
  data/landings.ts              the search landing pages: address, texts and preselected filter, English and Arabic
  entry-server.tsx              renders each page to HTML at build time (tools/postbuild.mjs); the browser hydrates it
  components/Opening.tsx        the first screen, the seven towers side by side; Towers.tsx the finder and the seven; Row.tsx the seven windows small; Bay.tsx one window; Tray.tsx the shortlist
  components/CityMap.tsx        the plan of the city, list and photographs in step
  components/BriefLine.tsx, LeaseLine.tsx   the leasing filter as a sentence, to the towers or to WhatsApp
  components/Ask.tsx            every enquiry: a WhatsApp link with its message (lib/wa.ts writes it), and the panel at the end of a page
  pages/                        Home, Portfolio, Tower, Leasing, About, Contact
```

## Data architecture

`src/data/properties.ts` exports `Property[]` (type in `src/data/types.ts`): name, slug, district, address,
lead sentence, property type, specification (location, building, services), media ids, coordinates, **units**, SEO and
English + Arabic content. Components never hard-code property facts.

* **Inventory.** No availability is published until the company writes it in a table: a Google Sheet or `public/data/availability.csv`
  (`docs/AVAILABILITY.md`, `src/lib/units.ts`). Until then every page says that availability is confirmed on WhatsApp.
* **Coordinates.** `precision: "building"` means the footprint was matched on the map (Al Jawhara, Shaikha, Downtown, Salwa).
  `precision: "street"` (Pearl 1, Pearl 2, Silk) comes from address records and can be some tens of metres out; the map says so.
  To correct one: change `lat`/`lng` and the precision, then run `tools/city_map.py`.
* **CMS / dashboard later.** Replace the static export with a loader returning the same `Property[]` shape
  (e.g. fetch from an API at build time or at runtime); the UI is already decoupled from the data.

## Media pipeline

1. `python3 tools/enhance.py --models <dir>` — needs `torch`, `numpy`, `pillow` and the two
   `realesr-general-x4v3` weight files from the Real-ESRGAN v0.2.5.0 release. Each photograph is
   upscaled 4× by the network, super-sampled back to a ≤4320 px master and lightly graded.
   The network is a restoration model, not a generative one: it cannot add floors, windows or landmarks.
2. `python3 tools/natural.py` — needs `numpy`, `pillow`. Colour, light and contrast of the original file, with 40% of the finest
   detail from step 1 → `media/natural` (not in git). 
   Then `npm run graded` for the common sky `npm run silver` for the black-and-white prints and `python3 tools/colour.py` for the colour photographs.
3. `npm run media` — applies the crops in `catalog.json`, then AVIF + WebP at 480 to 2400 px, manifest. Then `npm run og` and `npm run brochures`.

**Downtown Tower.** Only photographs with the rooftop glazed, or without the rooftop in view, are shown. The files with the open steel
frame (`photo-gulf`, `ig-aerial`, `ig-roof-terrace`, the reel) stay in `media/originals` and are not published.

**Replacing photographs:** save the new file as `media/overrides/<asset id>.jpg` (ids are the keys in
`media/catalog.json`, e.g. `silk-tower/exterior-street-a`) and run `npm run media`. New photographs: add an
entry to `catalog.json`, reference its id in `stages.ts`.

**Instagram (@jawhara.kwt).** `media/instagram/edl.json` is the edit decision list: which public posts were
used, which tower each shows and how it was identified (signage, caption), which were rejected and why, the
frame times of every still, and the clip segments of every loop and of the homepage film. The downloaded reel
video tracks (silent) live in `media/originals/instagram/`.

* `python3 tools/ig_media.py --stills-only` — extracts the stills listed in the EDL into `media/originals/<tower>/ig-*.png`
  (then run `enhance.py` and `npm run media` as above; `enhance.py` only re-processes new or changed files).
**The films** (homepage and every tower page) come from one tool; the takes are listed at its top.

* `python3 tools/film.py --models <dir>` steadies and restores each take, keeps their colour, plays 30 fps footage at 24, dissolves the takes, and writes `public/media/video/<name>-1080.mp4`, `-720.mp4`, `-poster.webp` and `src/data/film.json`.
  They are shown in a tall frame no wider than the footage is sharp. Silk Tower has no reel: its film is a slow move over three of its photographs.
  `tools/ig_media.py` still extracts the stills named in `edl.json`; its own loops and film are no longer used.
* **AI video enhancement** (`--models` with the two Real-ESRGAN weight files, `tools/video_sr.py`): after
  stabilisation, every frame of every segment goes through the same Real-ESRGAN network as the photographs (4×, then
  anti-aliased down to a 1080×1920 master), and is then graded without extra sharpening. Such clips are marked `"hd": true`
  and also get `-1080.mp4` / `-1080.webm`, which wide screens load; full-screen phone video loads the
  720 file made from the enhanced master. It is a restoration network, not a generative one: it sharpens what was filmed
  and adds nothing. CPU only, bfloat16: about 2.4 s per frame on 4 cores. Enhanced segments are cached in
  `media/enhanced/video/` (git-ignored), keyed by source and in/out points.
* Loops play only when on screen, never with reduced motion or Save-Data, and always have a pause button.
* The gallery rows in `stages.ts` name the loop of each tower. Silk has none (no footage was published), nor Downtown (its footage shows the open rooftop).

## Enquiries

Every enquiry, viewing and floor-plan request is a link to `https://wa.me/<number>` with the message already written, in the language
of the page. `src/lib/wa.ts` writes every message and builds every address; `src/components/Ask.tsx` is the link. A message names the unit or tower that was
pressed, otherwise the tower of the page, otherwise none; the shortlist is named only by the shortlist's own button. A kind of space that the tower
does not offer is left out. The number is in one place,
`whatsapp` in `src/data/site.ts`; after changing it run `npm run brochures` (`tools/browser.mjs`: once, `npx playwright-core install chromium`), because the 14 PDFs carry it too. There is no form, telephone or e-mail
link, and the site never says that a message was sent: that happens in WhatsApp.

## Measurement

No banner is shown. Nothing is loaded until an ID is set. Then it loads for a visitor who arrives from a Google ad (`gclid`, `gbraid`, `wbraid`),
and for anyone else only after agreeing under "Cookie settings" at the foot of the page. Refusing there stops both. Set `VITE_GTM_ID` alone (tags are then managed in Tag Manager, from `dataLayer`), or the direct IDs without it.

| Event | Means |
| --- | --- |
| `whatsapp_click` | once per press: WhatsApp was opened. With `source` (where on the page), `language`, `intent` (ask, viewing, plans) and `tower`. **Not a lead**: nobody here knows whether the message was sent |
| `property_search`, `property_select`, `property_view`, `language_change` | use of the site |

A lead is a message that has arrived in the company's WhatsApp. This site cannot see that and never reports one.

Names, telephone numbers, e-mail addresses and message texts are never passed to an event.
In GA4, switch off *Enhanced measurement → Outbound clicks* (and in Tag Manager any tag that sends the click URL): it would send the address of the WhatsApp link, and the message is in it.
Links for advertisements: `/offices-for-rent-sharq/?utm_source=…`, or any filter, e.g. `/leasing/?space=office&district=sharq&area=400`.

## To confirm before launch

* `site.whatsapp` in `src/data/site.ts` — confirm that +965 566 65190 is registered on WhatsApp.
* Arabic tower names (`برج سلك`, `برج بيرل`, `برج داون تاون`) and all Arabic copy — professional draft for native review.
* The positions of Pearl 1, Pearl 2 and Silk (see above).
* Spelling: the site says Shaikha, the sign on the building says SHEIKHA.
* The official Arabic company name in `site.ts`.
* **Al Jawhara Tower imagery.** The hero is the lattice-framed tower shown in Jawhara's own reel and cover artwork.
  Two profile photographs previously assumed to be Al Jawhara (a curved striped tower and a domed tower) are kept
  in `media/catalog.json` as `kuwait-city/*` with `published: false` until their identity is confirmed.
* Shaikha Tower district: the profile says Al-Qibla, an Instagram caption says Salhiya.
* Some banners on the buildings show other telephone numbers. Those photographs are cropped above the banner or not used (`crop` in `media/catalog.json`).

## Accessibility & performance notes

* `prefers-reduced-motion`: no smooth scrolling, no scrubbed or entrance animation.
* The homepage sequence is held with CSS `position: sticky`; scrolling is never hijacked.
* Every route is a finished HTML page before any script runs; opening animations are CSS and start with the first paint.
* Images are lazy-loaded with honest `sizes`; routes are code-split; fonts are preloaded per language.

## v2/: the 3D site (preview)

A separate site in `v2/`, built by the same workflow and published at `<site>/preview/` (kept out of search engines). It shares this site's facts
(`src/data`) and photographs; the design and code are its own. `cd v2 && npm ci && npm run dev`.

| | |
| --- | --- |
| `src/three/registry.ts` | every tower the explorer can open; how to add the next one |
| `src/three/jawhara.ts`, `plan.ts`, `furnish.ts` | Al Jawhara Tower, drawn from photographs and its footprint on the open city map. **Illustrative**: floor count, floor numbers, rooms and furniture are examples |
| `src/three/glb.ts` | loads a tower exported from CAD/BIM as GLB; the naming of its parts is described there |
| `src/three/city.ts`, `public/model/` | Kuwait City from OpenStreetMap and Overture Maps (`tools/city3d.py`). Pearl 1, Pearl 2 and Silk are markers: only their street is known |
| `src/lib/units.ts` | units to let: from `properties.ts`, or live from `VITE_INVENTORY_URL` (JSON). Shown per floor only on a `measured` model |
| `public/stills/` | pictures of the model for devices without 3D; made with `lab.html` after a change to camera or light |

To make it the main site: build `v2` to `dist` with the main `VITE_BASE`, add the measurement variables, and copy `public/media`, `public/brand` and `public/og` next to it.
