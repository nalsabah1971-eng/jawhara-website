# Jawhara Al-Shuwaikh | Release review

Reviewed 24 December 2026. The implementation checkpoint is [9fcee6c](https://github.com/nalsabah1971-eng/jawhara-website/commit/9fcee6c17dcd00bda2a75c6e7277e542326be9f2). The [recovery branch](https://github.com/nalsabah1971-eng/jawhara-website/tree/backup/before-jawhara-edition) retains the previous site at 3cbf679. The [review build](https://jawhara-kuwait-architecture.wideplume64.chatgpt.site) is private and uses root-relative links and noindex. The production configuration targets the existing GitHub Pages project path.

## What changed

The opening is a set of seven façade studies. Each real photograph can be exchanged for a line drawing taken from that same image. Select any tower by name, use the arrow keys, swipe or go straight to the property collection. No timed tour is required. The home page introduces the company, its office interiors, its locations and the leasing team. The seven property pages have different photographic compositions, facts, galleries, viewing and plan requests. The archive includes 14 bilingual property downloads, two per tower.

The collection and leasing pages share a shortlist within the browser tab. Visitors can filter by use and district, compare the published specifications, remove a property or start over. The form also accepts area, budget and dates. The property category list and the list of available units are separate. Requests for a specific tower or unit are scoped to that enquiry. Contact and search landing pages do not silently include the portfolio shortlist.

The new bilingual showroom and headquarters landing pages extend the 36 original route documents to 40. Each page has static HTML, canonical and language links, social metadata and structured data. The GitHub workflow still builds from main. The archived 3D experiment redirects to the new home page at its former preview address.

[Desktop in English](screens/en-1440.jpg) · [Desktop in Arabic](screens/ar-1440.jpg) · [Mobile in English](screens/en-390.jpg) · [Mobile in Arabic](screens/ar-390.jpg)

## Review and fixes

| Perspective | Decision and check |
| --- | --- |
| Creative direction | Retained architectural proportions and original signage, matched line drawings to the portraits and revised image crops, PDF and link preview art. |
| Corporate tenant | Kept seven names visible, distinguished tower uses from confirmed stock, and added navigable comparison columns with full location and amenity information. |
| Leasing team | Fixed a stale unit request, removed undersized and unknown-size inventory matches, checked the selected property and district in both message formats, and required explicit backend acknowledgement for a direct submission. |
| Mobile visitor | Corrected a map that could scroll inside its own frame, kept primary actions visible in short landscape layouts, and tested menu focus, gallery navigation and comparison scrolling. |
| Frontend engineering | Fixed static output that initially positioned the footer above the page. Blocked a delayed filter update from replacing a new destination during navigation. Checked recovery when photographs are unavailable. |

## Test evidence

The test harness intercepts canonical addresses with files from the production build. A clean dependency install and a second production build produced identical files. The legacy preview build also completed. No published GitHub release is implied by these local tests.

| Check | Observed result |
| --- | --- |
| English and Arabic routing | 40 documents, including all 14 tower pages and 14 search documents. Static main content and headings were present before hydration. |
| Chromium and WebKit layout | 400 viewport checks per engine at widths 360, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels, plus 844 × 390 landscape. No detected heading or document overflow. |
| Links and interaction | 2,472 rendered links enumerated per engine, including repeated navigation. Internal paths and fragment targets checked. 140 tower selection checks per engine. |
| Accessibility | 80 axe scans in Chromium at 390 and 1440 pixels. No reported violations for the tested WCAG A and AA rules. Automated tests cannot establish complete conformance. |
| Photography | 120 primary viewport screenshots, additional detail and interaction captures, 94 gallery selections across the 14 language-specific tower pages and 28 rendered PDF pages. |
| Enquiries | Viewing and plan requests, telephone links, email and WhatsApp destination and message checks, form validation, district and use filters, shortlist, language switch and synthetic inventory. No real prospect details or external messages were sent. |
| Resilience | Delayed and failed images, slow loading of the leasing route, reduced motion, menu and gallery keyboard controls, comparison, map targets, direction of text and preservation of tower selection. |

These tests use browser engines and emulated dimensions. No physical iPhone, iPad or Android device, live delivery receipt, production analytics or field Core Web Vitals sample was available.

## Performance

Lighthouse 13.9.1 mobile lab runs used Chromium 158 on a loopback HTTP server with gzip and the production GitHub project path. Each navigation started a fresh browser. Homepage values are medians of three runs per language and per batch. The other pages were sampled once. Timing and category medians are calculated independently.

| Page and run conditions | Performance runs | Performance | Accessibility | Best practices | SEO | FCP (s) | LCP (s) | CLS | TBT (ms) | Transfer (kB) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home EN, isolated | 67, 94, 91 | 91 | 100 | 100 | 100 | 0.91 | 2.19 | 0 | 335 | 490 |
| Home AR, isolated | 89, 75, 67 | 75 | 100 | 100 | 100 | 0.92 | 2.27 | 0 | 1145 | 574 |
| Home EN, initial batch | 69, 81, 70 | 70 | 100 | 100 | 100 | 0.92 | 2.19 | 0 | 2035 | 490 |
| Home AR, initial batch | 83, 68, 59 | 68 | 100 | 100 | 100 | 0.94 | 2.29 | 0 | 3026 | 574 |
| Portfolio EN | 86 | 86 | 100 | 100 | 100 | 0.92 | 0.92 | 0 | 551 | 505 |
| Leasing EN | 99 | 99 | 100 | 100 | 100 | 0.92 | 1.22 | 0 | 125 | 308 |
| Downtown EN | 79 | 79 | 100 | 100 | 100 | 0.93 | 2.51 | 0 | 720 | 616 |

The first batch overlapped browser tooling installation. The second followed the WebKit runs with no concurrent test or installation job. Long main-thread tasks during rendering and JavaScript startup affected the performance scores, especially in the first batch. The 90-point performance target was not consistent across pages. The entry script is about 124 kB gzip. The measured timings and transfer weights depend on this test machine and serving configuration.

The local run does not measure live GitHub caching, network conditions in Kuwait or real-user Interaction to Next Paint. Monitor these separately on the public domain. Total Blocking Time is a lab measurement. A local SEO score also cannot establish indexing or control of the origin-level robots file. See the repeatable test in the [maintenance guide](../README.md#repeat-the-mobile-performance-test).

## Management handover

* The availability CSV contains column headers only. No vacancies, rents or space measurements were inferred. Use [the inventory instructions](AVAILABILITY.md) to publish approved unit records.
* The current build uses the existing telephone, email and WhatsApp details. The visitor sends the message in their own app. The site has no enabled direct delivery endpoint. Retain the manual handoff until the company configures its private destination, access controls, spam protection, retention policy and a receipt test.
* Only four building positions have footprint-level verification. Pearl 1, Pearl 2 and Silk are marked approximate and use address searches. Supply entrance coordinates, signed-off specifications, plans and separately identified professional photographs for the two Pearl towers. Confirm the Shaikha spelling and district, the registered Arabic company name and WhatsApp registration before a public campaign.
* A complete view of the Silk crown, higher-resolution lobby and office photographs and accurate building models would support future improvements. Interactive floor selection needs actual drawings or verified geometry. No invented floors, construction history, awards, tenants or occupancy claims were introduced.
* See [the design and asset audit](CONCEPT.md) and [the maintenance guide](../README.md) for source files, replacements, configuration and rollback. Before publishing, verify that main still matches the reviewed base. Release through the existing Pages workflow and verify the deployed URLs, headers and contact handoffs on the public host.
