import { COMPANY, SITE_URL, type Lang } from '@/lib/config';
import { countryName, fmt, getMessages, numberFmt } from '@/lib/i18n';
import { brandName, stockLabel, stockOrigin } from '@/lib/labels';
import { listingPath, listVehicles, targetPath } from '@/lib/route';
import { jsonLd } from '@/lib/seo';
import { countryLangs, TARGET_COUNTRIES, type Region } from '@/data/countries';
import { BODY_TYPES, BRANDS, type StockCountryCode } from '@/data/taxonomy';
import { VEHICLES } from '@/data/vehicles';
import { getExtra } from '@/lib/extra';
import { staticPath } from '@/lib/route';
import { Finder } from '../Extras';
import { stockOptions, VehicleGrid } from '../ui';

const REGION_LABEL: Record<Region, Record<Lang, string>> = {
  'east-africa': { en: 'East Africa', fr: 'Afrique de l’Est', es: 'África Oriental', pt: 'África Oriental', sw: 'Afrika Mashariki', de: 'Ostafrika', nl: 'Oost-Afrika', pl: 'Afryka Wschodnia' },
  'southern-africa': { en: 'Southern Africa', fr: 'Afrique australe', es: 'África austral', pt: 'África Austral', sw: 'Kusini mwa Afrika', de: 'Südliches Afrika', nl: 'Zuidelijk Afrika', pl: 'Afryka Południowa' },
  'west-africa': { en: 'West Africa', fr: 'Afrique de l’Ouest', es: 'África Occidental', pt: 'África Ocidental', sw: 'Afrika Magharibi', de: 'Westafrika', nl: 'West-Afrika', pl: 'Afryka Zachodnia' },
  'central-africa': { en: 'Central Africa', fr: 'Afrique centrale', es: 'África Central', pt: 'África Central', sw: 'Afrika ya Kati', de: 'Zentralafrika', nl: 'Centraal-Afrika', pl: 'Afryka Środkowa' },
  'north-africa': { en: 'North Africa', fr: 'Afrique du Nord', es: 'África del Norte', pt: 'Norte de África', sw: 'Afrika Kaskazini', de: 'Nordafrika', nl: 'Noord-Afrika', pl: 'Afryka Północna' },
  caribbean: { en: 'Caribbean', fr: 'Caraïbes', es: 'Caribe', pt: 'Caraíbas', sw: 'Karibiani', de: 'Karibik', nl: 'Caribisch gebied', pl: 'Karaiby' },
  'central-america': { en: 'Central America', fr: 'Amérique centrale', es: 'Centroamérica', pt: 'América Central', sw: 'Amerika ya Kati', de: 'Mittelamerika', nl: 'Midden-Amerika', pl: 'Ameryka Środkowa' },
  'south-america': { en: 'South America', fr: 'Amérique du Sud', es: 'Sudamérica', pt: 'América do Sul', sw: 'Amerika Kusini', de: 'Südamerika', nl: 'Zuid-Amerika', pl: 'Ameryka Południowa' },
  'north-america': { en: 'North America', fr: 'Amérique du Nord', es: 'Norteamérica', pt: 'América do Norte', sw: 'Amerika Kaskazini', de: 'Nordamerika', nl: 'Noord-Amerika', pl: 'Ameryka Północna' },
  europe: { en: 'Europe', fr: 'Europe', es: 'Europa', pt: 'Europa', sw: 'Ulaya', de: 'Europa', nl: 'Europa', pl: 'Europa' }
};

const flag = (iso: string) => String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)));
const STOCK_ISO: Record<string, string> = { japan: 'JP', uae: 'AE', singapore: 'SG', thailand: 'TH', china: 'CN', uk: 'GB', germany: 'DE', usa: 'US', 'south-korea': 'KR' };

export function HomeView({ lang, stock }: { lang: Lang; stock: StockCountryCode }) {
  const t = getMessages(lang);
  const h = t.home;
  const e = getExtra(lang);
  const live = VEHICLES.filter((x) => x.status !== 'sold');
  const newest = (f: (x: (typeof VEHICLES)[number]) => boolean, n = 8) => live.filter(f).sort((a, b) => b.addedAt.localeCompare(a.addedAt) || a.stockId.localeCompare(b.stockId)).slice(0, n);
  const jpCars = live.filter((x) => x.stockCountry === 'japan' && x.type === 'cars');
  const secJapan = newest((x) => x.stockCountry === 'japan' && x.type === 'cars', 8);
  const secTrucks = newest((x) => x.type === 'trucks', 8);
  const secUae = newest((x) => x.stockCountry === 'uae' && x.type === 'cars', 8);
  const secSgTh = newest((x) => (x.stockCountry === 'singapore' || x.stockCountry === 'thailand') && x.type === 'cars', 8);
  const secMach = newest((x) => x.type === 'machinery', 8);
  const makes = Object.keys(BRANDS).filter((b) => BRANDS[b].japanese).map((b) => ({ b, n: jpCars.filter((x) => x.brand === b).length })).filter((m) => m.n);
  const bodies = BODY_TYPES.map((b) => ({ b, n: jpCars.filter((x) => x.body === b).length })).filter((m) => m.n);
  const regions = [...new Set(TARGET_COUNTRIES.map((c) => c.region))];
  const cn = (c: (typeof TARGET_COUNTRIES)[number]) => countryName(lang, c.iso);
  const cl = (c: (typeof TARGET_COUNTRIES)[number]) => (countryLangs(c).includes(lang) ? lang : 'en');
  const stockTiles = stockOptions(lang).map((o) => ({ ...o, iso: STOCK_ISO[o.code] || '' }));
  const guideCountries = ['kenya', 'tanzania', 'uganda', 'zambia', 'zimbabwe', 'ghana', 'jamaica', 'bahamas', 'guyana', 'united-kingdom', 'ireland', 'chile', 'mozambique']
    .map((sl) => TARGET_COUNTRIES.find((c) => c.slug === sl)).filter(Boolean) as (typeof TARGET_COUNTRIES);
  const finderDests = TARGET_COUNTRIES.map((c) => ({ slug: c.slug, name: cn(c), href: targetPath(cl(c), c) })).sort((a, b) => a.name.localeCompare(b.name, lang));
  const makesFor = (type: 'cars' | 'trucks' | 'machinery') =>
    [...new Set(live.filter((x) => x.type === type).map((x) => x.brand))].sort().map((b) => ({ label: brandName(b), href: listingPath(lang, { stock: live.find((x) => x.type === type && x.brand === b)!.stockCountry, condition: 'used', type, brand: b, filters: {} }) }));
  const finderLinks = { cars: listingPath(lang, { stock: 'japan', condition: 'used', type: 'cars', filters: {} }), trucks: listingPath(lang, { stock: 'japan', condition: 'used', type: 'trucks', filters: {} }), machinery: listingPath(lang, { stock: 'china', condition: 'used', type: 'machinery', filters: {} }) };
  const faqItems = [1, 2, 3, 4, 5, 6].map((n) => ({ q: (e.faq as any)[`q${n}`] as string, a: (e.faq as any)[`a${n}`] as string }));

  const org = {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: COMPANY.name,
    url: SITE_URL + '/',
    email: COMPANY.email.info,
    telephone: COMPANY.phones[0].display,
    address: { '@type': 'PostalAddress', streetAddress: 'Premises 8253, Dubai Digital Park, Building A2, Dubai Silicon Oasis', addressLocality: 'Dubai', addressCountry: 'AE' },
    department: COMPANY.offices.slice(1).map((o) => ({ '@type': 'AutoDealer', name: `${COMPANY.name} – ${o.city}`, address: { '@type': 'PostalAddress', streetAddress: o.address, addressCountry: o.iso } })),
    openingHours: ['Mo-Fr 09:00-18:00', 'Sa 09:00-13:00']
  };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqItems.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  // No WebSite SearchAction: the data-connected search never creates URLs (Page Blueprint p.12).
  const Section = ({ title, items, href, id }: { title: string; items: typeof secJapan; href: string; id?: string }) => (
    <section className="wrap block" id={id}>
      <div className="block__head"><h2>{title}</h2><a href={href}>{e.sections.viewAll} →</a></div>
      <VehicleGrid lang={lang} items={items} />
    </section>
  );

  return (
    <>
      <section className="hero hero--ref">
        <div className="wrap hero__in">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--light">{h.eyebrow}</p>
            <h1>{e.hero.h1a} <em>{e.hero.h1b}</em></h1>
            <p className="lead">{e.hero.sub}</p>
            <div className="cta-row">
              <a className="btn btn--primary" href="#find">{e.hero.find}</a>
              <a className="btn btn--outline" href={staticPath(lang, 'how-to-buy')}>{e.hero.how}</a>
            </div>
          </div>
        </div>
        <div className="wrap">
          <p className="tiles__title">{e.hero.tilesTitle}</p>
          <ul className="ctiles">
            {stockTiles.map((o) => <li key={o.code}><a href={o.href}><span className="ctiles__flag" aria-hidden="true">{flag(o.iso)}</span><b>{o.label}</b><small>{o.count}</small></a></li>)}
          </ul>
        </div>
        <div className="wrap stats">
          <div><b>{COMPANY.totalStockLabel}</b><span>{h.stat1}</span></div>
          <div><b>{COMPANY.shipping.roroPerMonth}</b><span>{h.stat2}</span></div>
          <div><b>{COMPANY.shipping.containerPerMonth}</b><span>{h.stat3}</span></div>
          <div><b>{TARGET_COUNTRIES.length}</b><span>{h.stat4}</span></div>
        </div>
      </section>

      <section className="wrap block" id="find">
        <Finder t={e.finder} dests={finderDests} links={finderLinks} makes={{ cars: makesFor('cars'), trucks: makesFor('trucks'), machinery: makesFor('machinery') }} />
        <ul className="truststrip">{[e.trust.t1, e.trust.t2, e.trust.t3, e.trust.t4].map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      <Section id="japan" title={e.sections.jp} items={secJapan} href={listingPath(lang, { stock: 'japan', condition: 'used', type: 'cars', filters: {} })} />
      <Section title={e.sections.trucks} items={secTrucks} href={listingPath(lang, { stock: 'japan', condition: 'used', type: 'trucks', filters: {} })} />
      <Section title={e.sections.ae} items={secUae} href={listingPath(lang, { stock: 'uae', condition: 'used', type: 'cars', filters: {} })} />
      <Section title={e.sections.sgth} items={secSgTh} href={listingPath(lang, { stock: 'thailand', condition: 'used', type: 'cars', filters: {} })} />
      <Section title={e.sections.mach} items={secMach} href={listingPath(lang, { stock: 'china', condition: 'used', type: 'machinery', filters: {} })} />

      <section className="wrap block tiles3">
        <div className="tile">
          <h2>{h.byMake}</h2>
          <ul className="linklist">{makes.map(({ b, n }) => <li key={b}><a href={listingPath(lang, { stock: 'japan', condition: 'used', type: 'cars', brand: b, filters: {} })}>{brandName(b)}<span>{n}</span></a></li>)}</ul>
        </div>
        <div className="tile">
          <h2>{h.byBody}</h2>
          <ul className="linklist">{bodies.map(({ b, n }) => <li key={b}><a href={listingPath(lang, { stock: 'japan', condition: 'used', type: 'cars', body: b, filters: {} })}>{(t.bodies as Record<string, string>)[b]}<span>{n}</span></a></li>)}</ul>
        </div>
        <div className="tile">
          <h2>{h.byLocation}</h2>
          <ul className="linklist">{stockOptions(lang).map((o) => <li key={o.code}><a href={o.href}>{o.label}<span>{o.count}</span></a></li>)}</ul>
        </div>
      </section>

      <section className="dest" id="destinations">
        <div className="wrap">
          <h2>{h.byDestination}</h2>
          <p className="lead">{h.destinationLead}</p>
          <div className="dest__grid">
            {regions.map((rg) => (
              <div key={rg}>
                <h3>{REGION_LABEL[rg][lang]}</h3>
                <ul>
                  {TARGET_COUNTRIES.filter((c) => c.region === rg).sort((a, b) => cn(a).localeCompare(cn(b), lang)).map((c) => (
                    <li key={c.slug}><a href={targetPath(cl(c), c)} hrefLang={cl(c)}><span aria-hidden="true">{flag(c.iso)}</span> {cn(c)}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap block" aria-labelledby="howh">
        <h2 id="howh">{e.how.title}</h2>
        <p className="muted">{e.how.lead}</p>
        <ol className="steps6">
          {[1, 2, 3, 4, 5, 6].map((n) => <li key={n}><span className="why__n">{n}</span><h3>{(e.how as any)[`s${n}t`]}</h3><p>{(e.how as any)[`s${n}`]}</p></li>)}
        </ol>
      </section>

      <section className="wrap block">
        <h2>{e.why2.title}</h2>
        <div className="why">
          {[1, 2, 3, 4].map((n) => <div key={n} className="why__item"><span className="why__n">0{n}</span><h3>{(e.why2 as any)[`p${n}t`]}</h3><p>{(e.why2 as any)[`p${n}`]}</p></div>)}
        </div>
      </section>

      <section className="wrap block" id="stories">
        <h2>{e.stories.title}</h2>
        <p className="muted notice">{e.stories.empty}</p>
      </section>

      <section className="wrap block" id="guides">
        <div className="block__head"><h2>{e.guides.title}</h2><a href={staticPath(lang, 'contact-us')}>{e.guides.team} →</a></div>
        <p className="muted">{e.guides.lead}</p>
        <ul className="guides">
          {guideCountries.map((c) => <li key={c.slug}><a href={targetPath(cl(c), c)} hrefLang={cl(c)}><span aria-hidden="true">{flag(c.iso)}</span> {cn(c)}</a></li>)}
        </ul>
      </section>

      <section className="wrap block" id="faq">
        <div className="block__head"><h2>{e.faq.title}</h2><a href={staticPath(lang, 'faqs')}>{e.faq.all} →</a></div>
        <div className="faqs">{faqItems.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </section>

      <section className="wrap block">
        <div className="ctaband">
          <div><h2>{e.cta.title}</h2><p>{e.cta.text}</p></div>
          <a className="btn btn--primary" href={staticPath(lang, 'contact-us')}>{e.cta.btn}</a>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqLd)} />
    </>
  );
}

export { stockLabel };
