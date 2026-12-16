# Universal Motors — international multilingual vehicle site

This is a Next.js 15 (App Router) build of the **Universal Motors International SEO, GEO & URL Strategy** report. One domain is shared by 8 languages and 43 destination countries. Stock is organised in a ladder (stock country → condition → type → brand → body → filters → model → vehicle), and Japanese used cars come first.

## Quick start
```bash
npm install
npm run build && npm start          # http://localhost:3000
BASE=http://localhost:3000 npm run qa   # 1,722 automated checks of the report's rules
```

## How the report maps to the code
| Report requirement | Where it lives |
|---|---|
| One domain, English at root, `/fr/ /es/ /pt/ /sw/ /de/ /nl/ /pl/`, never `/en/` | `lib/config.ts`, `lib/route.ts` (`/en/…` 301s to the root) |
| 43 country landing pages `/{country}/`, `/fr/{country}/` with no IP redirects | `data/countries.ts`, `components/views/Target.tsx` |
| Rollout matrix: English plus each country's primary languages; unpublished languages return 404 and are left out of hreflang and sitemaps | `countryLangs()` in `data/countries.ts`, `publishedLangs()` in `lib/route.ts` |
| Stock ladder `/[lang]/[target]/[stock]-stock/used/{cars,trucks,machinery}/{brand}/{body}/…` | `lib/route.ts` → `resolvePath`, `listingPath` |
| Fixed filter order (steering, transmission, drivetrain, fuel, colour, model, year-a-b, engine-a-b, mileage-a-b); unknown values return 404; out-of-order paths 301 to the canonical order; set range bands | `classify()`, `resolveLadder()`, and `ENGINE_STOPS`/`MILEAGE_STOPS` in `data/taxonomy.ts` |
| Product URL `/japan-stock/used/cars/toyota/hatchback/toyota-aqua-2022/jpdc09079/` | `productPath()` |
| No stock ID → model page; stray `/zimbabwe/` or `/aqua/` → product; wrong brand or body → product by stock ID | `resolveLadder()` (every case is in `scripts/qa.mjs`) |
| Sold vehicles stay live, show similar stock and `SoldOut` availability | `components/views/Product.tsx` |
| Visible, linked breadcrumbs with a matching BreadcrumbList | `breadcrumbs()` in `lib/labels.ts`, `Breadcrumbs` in `components/ui.tsx` |
| Hreflang cluster, x-default = English, self canonical, `content-language` | `lib/seo.ts`, `app/layout.tsx`, `middleware.ts` |
| Index guards: a page needs stock; no ranges; at most one option filter; target pages index only the ladder and model levels | `listingIndexable()` |
| Sitemap index with one set per language (landing, stock, vehicles) and `xhtml:link` alternates | `app/sitemap.xml`, `app/sitemaps/[lang]/[file]`, `lib/pages.ts` |
| robots.txt | `app/robots.txt/route.ts` |
| Old URLs: one-hop 301s; old search URLs (`?s=`, `?searchFromBox=true`, `?searchTerm=`) return 410 | `lib/legacy.ts`, `data/legacy.ts`, `middleware.ts` |
| Lowercase and trailing-slash 301s in a single hop | `middleware.ts` |
| Data-connected search with Page / Listing archive / Filter page / Listing cards that never creates URLs | `app/api/search-index`, `SearchBox` in `components/client.tsx` |
| Three separate selectors: stock country (IP default via cookie, crawlable links), currency (USD, manual only), language (equivalent page) | `StockSelector`, `CurrencySelect`, `LanguageSwitcher` |
| Country page in 8 sections; no fake offices or reviews; never a fixed landed price | `components/views/Target.tsx` |
| GA4 events `view_item`, `select_destination_country`, `click_whatsapp`, `click_phone`, `form_start`, `generate_lead` | `components/client.tsx` (`track()`); set `NEXT_PUBLIC_GA4_ID` |
| JSON-LD: Organization/AutoDealer, WebSite, BreadcrumbList, ItemList, Product+Car+Offer, FAQPage, WebPage | views + `lib/seo.ts` |

## Data you must replace before launch
- **Inventory (`data/vehicles.ts`)**: the records copied from the live site are real. Records flagged `demo: true` (JPDC088xx, plus JPDC09079 and JPDC09151 used in the report's examples) are samples. Connect the stock API and keep the `Vehicle` shape. Real photos replace `CarArt`.
- **Legacy ID maps (`data/legacy.ts`)**: only the IDs quoted in the report are mapped (makeID 1 = Toyota, 8 = Isuzu, model 56 = Aqua, country 84/36 …). Export the full makeID / modelID / bodyID tables from the old database. An unmapped legacy vehicle returns 410.
- **Engine band 1500/1600 (report open point)**: old `MaxEngineSize=1600` snaps to the band `engine-1300-1500`. Change `ENGINE_STOPS` if the business wants a 1600 band.
- **Import rules (`data/countries.ts`)**: only rules with a confirmed source are shown. Every page also says the team confirms the rules with each quotation. Have the logistics team review these yearly.
- **Translations (`messages/*.ts`)**: complete, but they need native-speaker review (Swahili and Polish especially).
- **Currency rates (`lib/config.ts`)**: these are indicative and shown with "≈". Connect a rates feed if you need live values.
- **Brand colours**: the current site's CSS could not be fetched from the build environment. The tokens at the top of `app/globals.css` follow the report palette (navy / orange / teal). Swap in the exact hex values from the brand guide.

## Environment variables
| Var | Purpose |
|---|---|
| `NEXT_PUBLIC_NOINDEX` | **Pre-launch noindex is ON by default.** Every page gets `noindex, nofollow` (meta tag + `X-Robots-Tag` header) and robots.txt drops the Sitemap line. Set to `0` at launch and redeploy. |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (default `https://www.universalmotorsltd.com`) |
| `NEXT_PUBLIC_GA4_ID` | GA4 measurement ID; loads gtag only when set |
| `NEXT_PUBLIC_PREVIEW_BANNER` | `1` shows the "sample data" banner |
| `ENQUIRY_WEBHOOK_URL` | CRM / Zapier / Make endpoint that receives enquiry JSON; without it, enquiries are logged |

## December 2026 redesign (reference marketplace + five new reports)
What changed from v1, and where it lives:

| Source | Change | Where |
|---|---|---|
| Approved reference marketplace | Utility bar, nav, hero with stock-country tiles, finder, trust strip, per-country listing sections (Japan, trucks, UAE, Singapore and Thailand, machinery), how-buying-works, guides, FAQ, export CTA; all 34 reference listings with their stock IDs and legacy IDs | `components/views/Home.tsx`, `data/vehicles.ts` |
| Page Blueprint (11 Dec) | Destination-first finder, eligibility check, landed-cost estimate with visible assumptions, verification pack (request per item), payment safety, shipping timeline, saved vehicles and compare, WhatsApp float and mobile sticky bar, extra GA4 events | `components/Extras.tsx`, `data/duties.ts`, `components/views/Product.tsx` |
| Index, Crawl and Facet report (30 Nov) | INDEX = Make AND (NOT restricted OR body OR model); stage-2 sitemap gate (`SITEMAP_MIN_FILTER_STOCK`); `/new/` folder; empty combinations return 404; `/toyota/aqua/` served next to `/toyota/hatchback/aqua/` | `lib/route.ts`, `lib/pages.ts` |
| SEO Content Guidelines | Meta title (max 75), description (max 200), 50 to 80 word listing text in three rotated formulations, ALT helper; English only | `lib/content.ts` |
| Digital Growth Programme, URL redesign report | Folder structure and phase plan already matched by the v1 URL engine; no change needed | n/a |

Open points to confirm:
- **Reference design CSS was not reachable** from the build environment (the host is blocked), so the design follows its section structure and listings, not its exact pixels. Send screenshots or the CSS tokens to match it exactly.
- **Duty/excise rates** in `data/duties.ts` come from the buyer-journey research and are flagged unverified; freight and clearing are placeholders for operations. The calculator says so on screen.
- **No buyer stories** are shown (never invent reviews). Add real ones when buyers agree.
- **UK, Germany and USA stock tiles** are not shown: there is no stock there, and empty stock pages are 404 by rule.
- **Rav4 2021 engine size** was printed as "30,200 cc" in the reference; left blank.
- `/toyota/aqua/` and `/toyota/hatchback/aqua/` are duplicates; both are self-canonical as the report says. Consider canonicalising one.
- Translations of the new strings (`messages/extra-i18n.ts`) need native-speaker review.

## 16 December 2026 update
- **/new/ stock:** 8 demo new vehicles (`demo: true`, condition `new`) in `data/vehicles.ts` so the `/new/` folders resolve. Replace with real records from the stock feed.
- **Logo:** official logo in `public/logo.png` (header, footer, dashboard); favicon `public/icon.png`. Accent colour is now the logo yellow (#f9b518).
- **SEO dashboard:** `/admin/login/` and `/admin/seo/` (login/logout, session cookie, always noindex).
  Environment variables: `ADMIN_PASSWORD` (required), `ADMIN_USER` (default `admin`), `ADMIN_SECRET` (optional signing key).
  Shows index/noindex counts, sitemap totals per language, the stage-2 gate list, listing data/SEO-text issues, and a hreflang/canonical audit.
- Header stock count updated to 24,836 (live site figure). Only 72 vehicles are in the data until the full stock is imported.

### 16 December 2026 (2): country pages, search, stock buttons
- Country landing pages and their country-scoped listings now exist in all 8 languages (previously only the report's primary languages; other languages 404'd and home links fell back to English). XML sitemaps list country landing pages in every language, but country-scoped stock listings only in each country's primary languages + English (`sitemapLangs` in `lib/route.ts`). Confirm this departure from the rollout matrix (report p.18/p.26).
- Search: vehicles are now searchable by colour, fuel, transmission, drive, steering, condition and type in the visitor's language and English. The search-index endpoint was statically built and always returned English; it is now dynamic per `?lang=`. Results list up to 30.
- Stock-country buttons (flag, name, vehicle count) on country landing pages and above every listing; links keep condition/type when stock exists and never lead to an empty page.
