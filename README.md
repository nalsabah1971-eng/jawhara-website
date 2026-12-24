# Jawhara Al-Shuwaikh International Real Estate

A bilingual, statically rendered React and TypeScript website. Each address has its own complete HTML, content, canonical URL, language links, metadata and JSON-LD. The browser adds interaction and routes between pages. No WebGL, video playback, external map keys or continuous animation loop is required.

[Design and asset audit](docs/CONCEPT.md) · [Availability and enquiries](docs/AVAILABILITY.md) · [Release checks](docs/DELIVERY.md)

## Run it

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # type-check, bundle, then write per-route HTML + sitemap.xml + robots.txt into dist/
npm run preview    # serve dist/ locally
```

Use Node 22 as in the deployment workflow.

## Configure (`.env`, see `.env.example`)

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Approved public origin including any path prefix. Used for canonical URLs, Open Graph and the sitemap. **Set before deploying.** |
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
  `VITE_NOINDEX`, `VITE_ENQUIRY_ENDPOINT`. Example: `VITE_BASE=/jawhara-website/ VITE_SITE_URL=https://nalsabah1971-eng.github.io/jawhara-website npm run build`.

* **Vercel / Netlify / Cloudflare Pages** — build command `npm run build`, output directory `dist`.
  Every route already has its own `index.html` (`/portfolio/`, `/towers/silk-tower/`, `/ar/...`), so deep links
  work without rewrite rules. Add a catch-all fallback to `/404.html` (or `/index.html`) for unknown URLs.
* **Nginx** — `try_files $uri $uri/ /404.html;` and long-cache `/assets/` and `/media/` (file names are content-stable).

## Editing the public site

| File | What to update |
| --- | --- |
| `src/data/site.ts` | Contact details, company name, districts, categories and WhatsApp switch |
| `src/data/properties.ts` | Property facts, address, location precision, uses, facilities, editorial and SEO copy |
| `src/data/copy.ts` | English and Arabic interface labels, enquiry wording and company content |
| `src/data/landings.ts` | Commercial search routes, descriptions and default filters |
| `src/data/stages.ts` | Composition, galleries and supporting photography for each tower |
| `src/data/riwaq.ts` | The focal point used by portraits and PDF covers |
| `src/components/Facade.tsx` | Opening crops, navigation symbols and controls |
| `src/components/CityMap.tsx` | Geographic views, marker offsets and the Google Maps handoff |
| `src/lib/need.ts` | Session shortlist, search parameters and building matching |
| `src/lib/units.ts` | CSV and JSON parsing for public unit records |
| `public/data/availability.csv` | Public listings approved by the leasing team |

Authorised staff can make reviewed GitHub changes or maintain a controlled availability feed. Keep records for tenants, contact requests, staff and prospects out of the repository and out of every public download. Public build variables must never contain secrets. After editing data, check both languages and regenerate affected downloads.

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
   Check every result against the original. Reject invented detail, changed signs or altered outlines.
2. `python3 tools/natural.py` — needs `numpy`, `pillow`. Colour, light and contrast of the original file, with 40% of the finest
   detail from step 1 → `media/natural` (not in git). 
   Then `npm run graded` for the common sky.
3. `npm run media` — applies the crops in `catalog.json`, then AVIF + WebP at 480 to 2400 px, manifest. Then `npm run studies`, `npm run og` and `npm run brochures`.

**Downtown Tower.** Only photographs with the rooftop glazed, or without the rooftop in view, are shown. The files with the open steel
frame (`photo-gulf`, `ig-aerial`, `ig-roof-terrace`, the reel) stay in `media/originals` and are not published.

**Replacing photographs:** save the new file as `media/overrides/<asset id>.jpg` (ids are the keys in
`media/catalog.json`, e.g. `silk-tower/exterior-street-a`) and run `npm run media`. New photographs: add an
entry to `catalog.json`, reference its id in `stages.ts`. Keep the seven `riwaq/<slug>` identifiers for the portrait series and replace those exports as well when the opening changes. Run `npm run studies` after replacing a portrait. The alternate drawing is derived from that exact 1200 pixel WebP export. Recheck focal points, line drawings and silhouette controls.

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

The optional backend example is `backend/google-apps-script/Code.gs`: it stores each enquiry in the company's own Google Sheet, e-mails the team and
serves the available units. `docs/AVAILABILITY.md` sets it up. Any other endpoint must implement the response contract below.

No message is ever reported as sent unless a server confirmed it.

* **Default (no backend):** the form composes the message and hands it to the visitor's e-mail app
  (`mailto:`) or WhatsApp, or copies it.
* **With a backend:** set `VITE_ENQUIRY_ENDPOINT`. The form sends
  `POST application/json { kind, towers[], district, unit, space, name, company, phone, email, area, budget, timing, date, message, lang, subject, page, source }`
  and shows success only on a 2xx JSON response containing `{"ok":true}`. Return it after durable storage or confirmed delivery. Google Apps Script receives the same body using text/plain.
  `source` is the campaign the visitor came from (`utm_*`, `gclid`, landing page). A hidden honeypot field is checked in the
  browser. Validate again on the server and rate-limit requests. Use private notification credentials on the server only.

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

## Testing and rollback

The GitHub Pages job builds the root site and an archival redirect under `/preview/`. The old model experiment is retained in `v2` for historical reference only. Restore a previous release by creating a reviewed revert on top of the deployed branch. The untouched branch `backup/before-jawhara-edition` identifies the original tree. Never overwrite work that arrived after the release.

Run against the production subdirectory after `npm ci`. Playwright uses its installed browser by default. Set `CHROME_PATH` to use a specific executable. The presentation generators also accept this setting.

```bash
node node_modules/playwright-core/cli.js install chromium webkit
VITE_BASE=/jawhara-website/ VITE_SITE_URL=https://nalsabah1971-eng.github.io/jawhara-website npm run build
npm run qa
npm run journeys
node tools/collection.cjs
QA_BROWSER=webkit NO_AXE=1 NO_SHOTS=1 npm run qa
QA_BROWSER=webkit npm run journeys
```

The tests intercept the built files at their canonical paths. They never send a real request to a leasing agent. `QA_OUT` selects the output directory. The journeys use synthetic data intercepted in the test browser. Leave the production CSV empty until management provides a verified schedule. The optional analytics settings in the existing workflow stay inactive until configured.

Use the Pages URL as the canonical address until the organisation approves a domain. For a domain migration update Pages and DNS, configure HTTPS, set the base path and site URL, update redirects, then recheck all 40 routes. A project on a shared origin does not control the origin-level robots file. At the new domain root publish the generated robots file and sitemap and submit the latter to the search console.

## Repeat the mobile performance test

Run the production build above before testing. Put Lighthouse and the test browser controller in a temporary directory. The public site has no dependency on either package. Set `CHROME_PATH` to an installed Chrome or Chromium executable.

```bash
export LAB_DIRECTORY="$(mktemp -d)"
npm install --prefix "$LAB_DIRECTORY" lighthouse@13.9.1 puppeteer-core@26.3.0
node tools/measure.mjs 0 1 0 1 0 1 2 4 16
```

The arguments are zero-based positions in the built sitemap. The runner serves the built project path on localhost with gzip, starts a fresh process for each mobile navigation and emits one JSON record per run. Compare medians from a quiet machine, record the browser version and avoid extrapolating lab data to actual tenant devices.
