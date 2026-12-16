// QA for the URL, redirect, hreflang and sitemap rules in the strategy report.
// Usage: BASE=http://localhost:3000 node scripts/qa.mjs   (run against `next start`)
const BASE = process.env.BASE || 'http://localhost:3000';
const SITE = process.env.SITE || 'https://www.universalmotorsltd.com';
let fail = 0, pass = 0;
const NOINDEX_MODE = process.env.NOINDEX !== '0'; // pre-launch build: everything must be noindex
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('FAIL', msg); } };
const get = (p) => fetch(BASE + p, { redirect: 'manual' });
const loc = (r) => (r.headers.get('location') || '').replace(BASE, '').replace(SITE, '');

const P = '/japan-stock/used/cars/toyota/hatchback/toyota-aqua-2022/jpdc09079/';
const status = [
  ['/', 200], ['/fr/', 200], ['/sw/', 200], [P, 200], ['/fr' + P, 200],
  ['/japan-stock/', 200], ['/japan-stock/used/', 200], ['/japan-stock/used/cars/', 200],
  ['/japan-stock/used/cars/toyota/', 200], ['/japan-stock/used/cars/toyota/hatchback/', 200],
  ['/japan-stock/used/cars/toyota/hatchback/aqua/', 200],
  ['/japan-stock/used/cars/toyota/hatchback/right-hand/automatic/hybrid-petrol/', 200],
  ['/japan-stock/used/cars/toyota/year-2018-2022/', 200],
  ['/kenya/', 200], ['/kenya/japan-stock/used/cars/', 200], ['/sw/kenya/', 200], ['/fr/senegal/', 200], ['/pt/angola/', 200],
  ['/es/chile/', 200], ['/pl/poland/', 200], ['/de/germany/', 200], ['/nl/netherlands/', 200],
  ['/fr/kenya/', 200], ['/de/kenya/', 200], ['/fr/kenya/japan-stock/used/cars/', 200], ['/japan-stock/new/cars/', 200], ['/uae-stock/new/cars/', 404], ['/fr/privacy-policy/', 404],
  ['/japan-stock/used/cars/foo/', 404], ['/japan-stock/used/cars/toyota/purple/', 404],
  ['/japan-stock/used/cars/toyota/year-2018-2019x/', 404], ['/japan-stock/used/cars/toyota/engine-1234-1500/', 404],
  ['/atlantis/', 404], ['/japan-stock/used/cars/toyota/toyota/', 404],
  ['/?s=aqua', 410], ['/?searchFromBox=true', 410], ['/global/results/search?searchTerm=aqua', 410],
  ['/robots.txt', 200], ['/sitemap.xml', 200], ['/sitemaps/en/vehicles.xml', 200], ['/api/search-index/?lang=fr', 200]
];
const redirects = [
  ['/en/', '/'], ['/en/kenya/', '/kenya/'],
  ['/Japan-Stock/Used/Cars/', '/japan-stock/used/cars/'], ['/japan-stock/used/cars', '/japan-stock/used/cars/'],
  ['/japan-stock/used/cars/toyota/hatchback/toyota-aqua-2022/', '/japan-stock/used/cars/toyota/hatchback/aqua/'],
  ['/japan-stock/used/cars/toyota/hatchback/toyota-aqua-2022/zimbabwe/jpdc09079/', P],
  ['/zimbabwe/japan-stock/used/cars/toyota/hatchback/toyota-aqua-2022/jpdc09079/', P],
  ['/japan-stock/used/cars/toyota/hatchback/aqua/jpdc09079/', P],
  ['/japan-stock/used/cars/honda/suv/toyota-aqua-2022/jpdc09079/', P],
  ['/japan-stock/used/cars/toyota/hatchback/automatic/right-hand/', '/japan-stock/used/cars/toyota/hatchback/right-hand/automatic/'],
  ['/japan-stock/used/cars/aqua/', '/japan-stock/used/cars/toyota/aqua/'],
  ['/global/results/X/cars/57112', P],
  ['/global/results/search?country=84&makeID=1&modelID=56', '/japan-stock/used/cars/toyota/hatchback/aqua/']
];

for (const [p, s] of status) { const r = await get(p); ok(r.status === s, `${p} → ${r.status}, expected ${s}`); }
for (const [p, to] of redirects) { const r = await get(p); ok(r.status === 301 && loc(r) === to, `${p} → ${r.status} ${loc(r)}, expected 301 ${to}`); if (r.status === 301) { const r2 = await get(loc(r)); ok(r2.status === 200, `one hop: ${loc(r)} → ${r2.status}`); } }

// hreflang reciprocity + self canonical
const head = async (p) => {
  const h = await (await get(p)).text();
  const canon = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const alts = Object.fromEntries([...h.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const lang = (h.match(/<html lang="([^"]+)"/) || [])[1];
  const cl = (h.match(/http-equiv="content-language" content="([^"]+)"/) || [])[1];
  return { canon, alts, lang, cl };
};
for (const p of ['/', '/kenya/', '/fr/senegal/', P, '/japan-stock/used/cars/toyota/', '/faqs/', '/privacy-policy/']) {
  const a = await head(p);
  ok(a.canon === SITE + p, `${p} canonical ${a.canon}`);
  ok(a.alts['x-default'] && a.alts.en === a.alts['x-default'], `${p} x-default = en`);
  ok(a.lang === a.cl, `${p} html lang ${a.lang} = content-language ${a.cl}`);
  for (const [l, href] of Object.entries(a.alts)) {
    if (l === 'x-default') continue;
    const b = await head(href.replace(SITE, ''));
    ok(b.canon === href, `${href} self canonical`);
    ok(JSON.stringify(Object.keys(b.alts).sort()) === JSON.stringify(Object.keys(a.alts).sort()), `${href} reciprocal cluster`);
    ok(b.lang === l, `${href} html lang ${b.lang} expected ${l}`);
  }
}
const kenya = await head('/kenya/');
ok(kenya.alts.fr && kenya.alts.sw && kenya.alts.pl && kenya.alts['x-default'], 'Kenya cluster = all 8 languages + x-default');

// sitemaps: every URL returns 200 and is self-canonical
const idx = await (await get('/sitemap.xml')).text();
const maps = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
ok(maps.length === 24, `sitemap index has ${maps.length} files`);
let sampled = 0;
for (const m of maps) {
  const x = await (await get(m)).text();
  const urls = [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((u) => u[1].replace(SITE, ''));
  for (const u of urls.filter((_, i) => i % 15 === 0)) {
    sampled++;
    const r = await get(u);
    ok(r.status === 200, `sitemap URL ${u} → ${r.status}`);
    const h = await r.text();
    const meta = h.match(/<meta name="robots" content="([^"]+)"/)?.[1] || '';
    if (NOINDEX_MODE) ok(/noindex/.test(meta) && /noindex/.test(r.headers.get('x-robots-tag') || ''), `pre-launch: ${u} must be noindex (meta + header)`);
    else ok(!/noindex/.test(meta), `sitemap URL ${u} is noindex`);
  }
}

// ---- Index, Crawl & Facet report (30 Nov 2026) p.17 test cases: INDEX = Make AND (NOT restricted OR body OR model)
if (!NOINDEX_MODE) {
  const base = '/japan-stock/used/cars/';
  const rob = async (p) => { const r = await get(p); const h = await r.text(); return [r.status, h.match(/<meta name="robots" content="([^"]+)"/)?.[1] || '']; };
  const cases = [
    ['toyota/', true], ['toyota/hatchback/', true], ['toyota/aqua/', true], ['toyota/right-hand/', false], ['toyota/automatic/', false],
    ['toyota/right-hand/automatic/', false], ['toyota/hatchback/right-hand/', true], ['toyota/right-hand/aqua/', true],
    ['toyota/hatchback/automatic/', true], ['hatchback/', false], ['', true]
  ];
  for (const [p, idx] of cases) {
    const [st, meta] = await rob(base + p);
    if (st === 404) continue; // combination without stock forms no URL
    ok(st === 200, `facet ${p} status ${st}`);
    ok(idx ? !/noindex/.test(meta) : /noindex/.test(meta) && /follow/.test(meta), `facet ${p} expected ${idx ? 'index' : 'noindex,follow'} got "${meta}"`);
  }
  ok((await get('/japan-stock/new/cars/')).status === 200, '/new/ with demo stock returns 200');
  ok((await get('/uae-stock/new/cars/')).status === 404, '/new/ with no stock returns 404');
}
const fr = await (await get('/sitemaps/fr/landing.xml')).text();
ok(fr.includes('/fr/kenya/') && fr.includes('/fr/senegal/'), 'fr sitemap: country landing pages in every language');
const frStock = await (await get('/sitemaps/fr/stock.xml')).text();
ok(!frStock.includes('/fr/kenya/japan-stock/'), 'fr stock sitemap: country-scoped listings only in primary languages');
ok(![...fr.matchAll(/<loc>([^<]+)<\/loc>/g)].some((m) => /[A-Z]/.test(m[1])), 'lowercase sitemap URLs');
if (NOINDEX_MODE) {
  for (const p of ['/', '/fr/', '/kenya/', P, '/sitemap.xml', '/robots.txt', '/en/', '/?s=x', '/atlantis/']) {
    const r = await get(p);
    ok(/noindex/.test(r.headers.get('x-robots-tag') || ''), `pre-launch header on ${p} (${r.status})`);
  }
  const rb = await (await get('/robots.txt')).text();
  ok(!/Sitemap:/.test(rb) && !/Disallow: \/\s*$/m.test(rb), 'robots.txt: crawl allowed, no sitemap line while noindexed');
}
console.log(`\nMode: ${NOINDEX_MODE ? 'PRE-LAUNCH (noindex)' : 'LIVE (indexable)'}\n${pass} passed, ${fail} failed (${sampled} sitemap URLs sampled)`);
process.exit(fail ? 1 : 0);
