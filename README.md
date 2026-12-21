# Jawhara Al-Shuwaikh — flagship website

React 19 · TypeScript · Vite · GSAP (ScrollTrigger, Flip) · Lenis · React Three Fiber.
Bilingual (English / Arabic, full RTL). Creative concept: **"Seven Elevations"** — the site is an
architect's drawing sheet: bone paper, Gulf-night ink, curtain-wall cobalt and the brass of the mark.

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
| `VITE_ENQUIRY_ENDPOINT` | Optional. URL that accepts a JSON `POST` for enquiries (see below). |

## Deploy

`dist/` is a static site; any static host works.

* **GitHub Pages (set up)** — `.github/workflows/pages.yml` builds and publishes on every push to `main`.
  In the repository: Settings → Pages → Source: **GitHub Actions**. By default it deploys to
  `https://<owner>.github.io/<repo>/` as a **staging copy hidden from search engines** (`noindex`,
  `robots.txt Disallow`). For launch, set the repository variables `VITE_NOINDEX=0`, and for a custom domain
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
  build-media.mjs               responsive AVIF/WebP + src/data/media.manifest.json  (npm run media)
  postbuild.mjs                 static route documents, sitemap.xml, robots.txt
src/
  data/properties.ts            THE property database (bilingual). Single source of truth.
  data/site.ts                  company contact details, districts, space types, WhatsApp switch
  data/copy.ts                  all interface + editorial copy, English and Arabic
  data/media.manifest.json      generated — the only media file the app reads
  lib/motion.tsx                Lenis ⇄ GSAP clock, scoped GSAP hook with cleanup, reduced-motion handling
  components/Seven.tsx          signature interaction ("Seven elevations")
  components/GlassImage.tsx     WebGL fluted-glass shader (React Three Fiber) with DOM fallback
  components/CityMap.tsx        drawn schematic map
  components/EnquiryForm.tsx    leasing enquiry / viewing request
  pages/                        Home, Portfolio, Tower, Leasing, About, Contact
```

## Data architecture

`src/data/properties.ts` exports `Property[]` (type in `src/data/types.ts`): name, slug, district, address,
description, property type, amenities, media ids, gallery, videos, coordinates, **units**, SEO and
English + Arabic content. Components never hard-code property facts.

* **Inventory.** `units: []` is empty for every tower because no verified availability was supplied.
  As soon as a tower has units, the tower page shows a unit table and the Leasing page shows
  floor-area / rent / availability filters automatically. Nothing is fabricated in the meantime.
* **Coordinates.** Every tower currently has `precision: "district"`: an approximate placement used only by the
  schematic map, labelled as approximate in the UI and omitted from structured data. Replace `lat`/`lng`
  with surveyed values and set `precision: "verified"` to publish them.
* **CMS / dashboard later.** Replace the static export with a loader returning the same `Property[]` shape
  (e.g. fetch from an API at build time or at runtime); the UI is already decoupled from the data.

## Media pipeline

1. `python3 tools/enhance.py --models <dir>` — needs `torch`, `numpy`, `pillow` and the two
   `realesr-general-x4v3` weight files from the Real-ESRGAN v0.2.5.0 release. Each photograph is
   upscaled 4× by the network, super-sampled back to a ≤4320 px master and lightly graded.
   The network is a restoration model, not a generative one: it cannot add floors, windows or landmarks.
2. `npm run media` — AVIF + WebP at 480/800/1200/1800 px, blur placeholder, dominant colour, manifest.

**Replacing photographs:** save the new file as `media/overrides/<asset id>.jpg` (ids are the keys in
`media/catalog.json`, e.g. `silk-tower/exterior-street-a`) and run `npm run media`. New photographs: add an
entry to `catalog.json`, reference its id in `properties.ts`.

**Instagram (@jawhara.kwt).** `media/instagram/edl.json` is the edit decision list: which public posts were
used, which tower each shows and how it was identified (signage, caption), which were rejected and why, the
frame times of every still, and the clip segments of every loop and of the homepage film. The downloaded reel
video tracks (silent) live in `media/originals/instagram/`.

* `python3 tools/ig_media.py --stills-only` — extracts the stills listed in the EDL into `media/originals/<tower>/ig-*.png`
  (then run `enhance.py` and `npm run media` as above; `enhance.py` only re-processes new or changed files).
* `python3 tools/ig_media.py [--only <slug|film|intro|hero>] [--models <dir>]` — needs `ffmpeg` built with `vidstab`,
  `libx264`, `libvpx`, `libwebp`. Each segment is trimmed, stabilised (two-pass vidstab), lightly denoised and graded,
  then joined (0.35 s dissolves for loops, 0.3 s for the intro and the homepage `hero` montage, hard cuts for the film)
  and encoded to `public/media/video/<name>-720.mp4`, `-720.webm`, `-540.mp4` (phones) and `-poster.webp`. No audio.
  Writes `src/data/video.manifest.json` (loops per tower, film/intro/hero chapters, source post URLs).
* **AI video enhancement** (`--models` with the two Real-ESRGAN weight files, `tools/video_sr.py`): after
  stabilisation, every frame of every segment goes through the same Real-ESRGAN network as the photographs (4×, then
  anti-aliased down to a 1080×1920 master), and is then graded without extra sharpening. Such clips are marked `"hd": true`
  and also get `-1080.mp4` / `-1080.webm`, which wide screens load; full-screen phone video (hero, intro) loads the
  720 file made from the enhanced master. It is a restoration network, not a generative one: it sharpens what was filmed
  and adds nothing. CPU only, bfloat16: about 2.4 s per frame on 4 cores. Enhanced segments are cached in
  `media/enhanced/video/` (git-ignored), keyed by source and in/out points.
* The opening sequence (`src/components/Intro.tsx`) plays `intro` from the EDL: six aerial shots of the real towers,
  each captioned with its tower. Returning visitors see only the last shot; Save-Data, a slow start or blocked
  autoplay fall back to the abstract version. Re-cut it by editing `intro` in `edl.json` and running
  `python3 tools/ig_media.py --only intro`.
* Loops play only when on screen, never with reduced motion or Save-Data, and always have a pause button.
* `media.videos` in `properties.ts` names the loop for each tower. Silk Tower has none (no footage was published).

## Enquiries

No message is ever reported as sent unless a server confirmed it.

* **Default (no backend):** the form composes the message and hands it to the visitor's e-mail app
  (`mailto:`) or WhatsApp, or copies it.
* **With a backend:** set `VITE_ENQUIRY_ENDPOINT`. The form sends
  `POST application/json { kind, towers[], space, name, company, phone, email, area, budget, timing, date, message, lang, subject, page }`
  and shows success only on a 2xx response. Any form service or serverless function that accepts JSON works.
  Add spam protection (honeypot / Turnstile) on the endpoint.

## To confirm before launch

* `site.whatsapp` in `src/data/site.ts` — confirm +965 5190 5666 is registered on WhatsApp, or set `enabled: false`.
* Arabic tower names (`برج الحرير`, `برج اللؤلؤة`, `برج داون تاون`) and all Arabic copy — professional draft for native review.
* Tower coordinates (see above).
* The official Arabic company name in `site.ts`.
* **Al Jawhara Tower imagery.** The hero is the lattice-framed tower shown in Jawhara's own reel and cover artwork.
  Two profile photographs previously assumed to be Al Jawhara (a curved striped tower and a domed tower) are kept
  in `media/catalog.json` as `kuwait-city/*` with `published: false` until their identity is confirmed.
* Shaikha Tower district: the profile says Al-Qibla, an Instagram caption says Salhiya.
* A podium banner in a Pearl Towers reel shows a different leasing number (5599 6992); not used on the site.

## Accessibility & performance notes

* `prefers-reduced-motion`: no intro, no smooth scrolling, no scrubbed animation; the signature section becomes a native swipe list.
* WebGL is an enhancement over a real `<img>`; without it the hero is unchanged apart from the glass effect.
* Images are lazy-loaded with honest `sizes`; routes are code-split; Three.js loads only on wide, motion-tolerant screens.
