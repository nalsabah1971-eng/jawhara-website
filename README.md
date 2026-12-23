# Jawhara Al-Shuwaikh — flagship website

React 19 · TypeScript · Vite · GSAP (ScrollTrigger) · Lenis. Bilingual (English / Arabic, full RTL).

**The design.** The photographs in the colours they were taken in, limestone paper, black ink, and one deep red taken from
Sadu weaving, which is also the ground of the city plan. Gold belongs to the feather mark only. Newsreader for display,
Hanken Grotesk for text, IBM Plex Sans Arabic.

**The aperture.** Each tower opens through a window cut to its own footprint on the city plan (`src/lib/aperture.ts`):
in the homepage sequence, on the towers index and between pages. Pearl 1, Pearl 2 (circle) and Silk
(rectangle) use neutral windows until their footprints are confirmed. Art direction per tower is in `src/data/stages.ts`.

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
| `VITE_ENQUIRY_ENDPOINT` | Optional. URL that accepts a JSON `POST` for enquiries (see below). |
| `VITE_GTM_ID`, `VITE_GA4_ID`, `VITE_GADS_*`, `VITE_META_PIXEL_ID`, `VITE_CLARITY_ID` | Optional measurement (see Measurement). On GitHub: Settings → Secrets and variables → Actions → **Variables**. |

## Deploy

`dist/` is a static site; any static host works.

* **GitHub Pages (set up)** — `.github/workflows/pages.yml` builds and publishes on every push to `main`.
  In the repository: Settings → Pages → Source: **GitHub Actions**. By default it deploys to
  `https://<owner>.github.io/<repo>/`, open to search engines. Repository variables: `VITE_NOINDEX=1` hides it
  again; for a custom domain set
  `VITE_BASE=/` and `VITE_SITE_URL=https://your-domain` (plus the domain under Settings → Pages).
* **Build variables** — `VITE_BASE` (sub-path the site is served from, default `/`), `VITE_SITE_URL`,
  `VITE_NOINDEX`, `VITE_ENQUIRY_ENDPOINT`. Example: `VITE_BASE=/jawhara/ npm run build`.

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
  enhance.py                    Real-ESRGAN super-resolution + conservative grade (Python, PyTorch)
  brand.py                      logo → transparent lock-up, mark, alpha mask, icons
  natural.py                    the photographs at twice their size, in their own colours → media/natural
  fonts.py                      the subset display font → src/fonts
  client_photos.py              the photographs supplied by the company, cropped → media/originals
  city_data.py, city_map.py     open map data → public/media/map/plan.svg + src/data/city.json (city_marks.json: landmark and street names)
  cutout.py, stage-assets.mjs   the seven towers cut out of their photographs → public/stage  (npm run stage)
  stills.mjs                    still pictures of the skyline, for browsers without WebGL  (npm run stills, with the dev server running)
  og.mjs                        link-preview images → public/og  (npm run og)
  build-media.mjs               responsive AVIF/WebP + src/data/media.manifest.json  (npm run media)
  postbuild.mjs                 static route documents, sitemap.xml, robots.txt
src/
  data/properties.ts            THE property database (bilingual). Single source of truth.
  data/site.ts                  company contact details, districts, space types, WhatsApp switch
  data/copy.ts                  all interface + editorial copy, English and Arabic
  data/stages.ts                art direction per tower: hero, homepage scene, photo rows
  data/media.manifest.json      generated — the only media file the app reads
  lib/motion.tsx                Lenis ⇄ GSAP clock, scoped GSAP hook with cleanup, reduced-motion handling
  lib/reveal.ts                 the motion vocabulary; lib/transition.ts is the page transition
  lib/aperture.ts               the footprint windows
  lib/need.ts                   what the visitor is looking for; one store shared by every page, the address bar and the messages
  lib/track.ts                  consent, campaign source and events (see Measurement)
  data/landings.ts              the search landing pages: address, texts and preselected filter, English and Arabic
  entry-server.tsx              renders each page to HTML at build time (tools/postbuild.mjs); the browser hydrates it
  stage/                        the skyline behind the pages, one three.js canvas for the whole site (see docs/CONCEPT.md)
    shots.ts                    every camera position, hour and colour; towers.ts where each tower stands; shaders.ts sky, water, drawing → photograph
    useStage.ts                 what a page asks for: `useStage({ from: { shot: "near:silk-tower" }, pace: "slow" }, [])`; its open sections carry the class `sees`
  components/Skyline.tsx        the opening and the way through the seven; Hits.tsx lays links exactly over the towers
  components/CityMap.tsx        the plan of the city, list and photographs in step
  components/BriefLine.tsx, LeaseLine.tsx   the leasing filter as a sentence, to the towers or to WhatsApp
  components/EnquiryForm.tsx    leasing enquiry / viewing request
  pages/                        Home, Portfolio, Tower, Leasing, About, Contact
```

## Data architecture

`src/data/properties.ts` exports `Property[]` (type in `src/data/types.ts`): name, slug, district, address,
lead sentence, property type, specification (location, building, services), media ids, coordinates, **units**, SEO and
English + Arabic content. Components never hard-code property facts.

* **Inventory.** No availability is published until the leasing team writes it in a table: the office sheet or `public/data/availability.csv`
  (`docs/AVAILABILITY.md`, `src/lib/units.ts`). Until then every page says that the team confirms what is free.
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
   detail from step 1 → `media/natural` (not in git). This is what the site shows. Then `npm run og` for the link previews.
3. `npm run media` — applies the crops in `catalog.json`, then AVIF + WebP at 480 to 2400 px, manifest.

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
**Video is not shown on the site any more** (the reel is too soft for a full screen). The steps below remain for the day better footage arrives.

* `python3 tools/ig_media.py [--only <slug|film>] [--models <dir>]` — needs `ffmpeg` built with `vidstab`,
  `libx264`, `libvpx`, `libwebp`. Each segment is trimmed, stabilised (two-pass vidstab), lightly denoised and graded,
  then joined with 0.35 s dissolves
  and encoded to `public/media/video/<name>-720.mp4`, `-720.webm`, `-540.mp4` (phones) and `-poster.webp`. No audio.
  Writes `src/data/video.manifest.json` (loops per tower, film chapters, source post URLs).
* `python3 tools/film.py` makes the homepage film: aerial takes only, shown at 24 fps with 0.6 s dissolves. It replaces the
  film cut still described in `edl.json`, so run it after `ig_media.py`. 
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

The ready-made backend is `backend/google-apps-script/Code.gs`: it stores each enquiry in the company's own Google Sheet, e-mails the team and
serves the available units. `docs/AVAILABILITY.md` sets it up. Any other endpoint works as described here.

No message is ever reported as sent unless a server confirmed it.

* **Default (no backend):** the form composes the message and hands it to the visitor's e-mail app
  (`mailto:`) or WhatsApp, or copies it.
* **With a backend:** set `VITE_ENQUIRY_ENDPOINT`. The form sends
  `POST application/json { kind, towers[], space, name, company, phone, email, area, budget, timing, date, message, lang, subject, page, source }`
  and shows success only on a 2xx response. Any form service or serverless function that accepts JSON works.
  `source` is the campaign the visitor came from (`utm_*`, `gclid`, landing page). A hidden honeypot field is checked in the
  browser; add rate limiting or Turnstile on the endpoint.

## Measurement

Nothing is loaded, and no banner is shown, until an ID is set. With an ID, nothing is loaded until the visitor agrees; the choice can be
changed on the Privacy page. Set `VITE_GTM_ID` alone (tags are then managed in Tag Manager, from `dataLayer`), or the direct IDs without it.

| Event | Means |
| --- | --- |
| `whatsapp_click`, `phone_click` | a button was pressed. **Not a lead**: nobody knows whether a message or call followed |
| `property_search`, `property_select`, `property_view`, `language_change` | use of the site |
| `viewing_request` | `status: handoff` when passed to WhatsApp or e-mail (also sent as `enquiry_handoff`), `confirmed` when the server accepted it |
| `enquiry_submitted` | the enquiry endpoint answered 2xx. The only event that counts as a lead (`VITE_GADS_LABEL_LEAD`, Meta `Lead`) |

Names, telephone numbers, e-mail addresses and message texts are never passed to an event.
Links for advertisements: `/offices-for-rent-sharq/?utm_source=…`, or any filter, e.g. `/leasing/?space=office&district=sharq&area=400`.

## To confirm before launch

* `site.whatsapp` in `src/data/site.ts` — confirm +965 5190 5666 is registered on WhatsApp, or set `enabled: false`.
* Arabic tower names (`برج الحرير`, `برج اللؤلؤة`, `برج داون تاون`) and all Arabic copy — professional draft for native review.
* The positions of Pearl 1, Pearl 2 and Silk (see above).
* Spelling: the site says Shaikha, the sign on the building says SHEIKHA.
* The official Arabic company name in `site.ts`.
* **Al Jawhara Tower imagery.** The hero is the lattice-framed tower shown in Jawhara's own reel and cover artwork.
  Two profile photographs previously assumed to be Al Jawhara (a curved striped tower and a domed tower) are kept
  in `media/catalog.json` as `kuwait-city/*` with `published: false` until their identity is confirmed.
* Shaikha Tower district: the profile says Al-Qibla, an Instagram caption says Salhiya.
* A podium banner in a Pearl Towers reel shows a different leasing number (5599 6992); not used on the site.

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
