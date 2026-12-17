import { PREF_TEXT } from '@/lib/prefsText';
import { TESTI_I18N } from '@/data/testimonials';
import { COMPANY, CURRENCIES, CURRENCY_CODES, LANGS, LANG_META, type Lang } from '@/lib/config';
import { countryName, fmt, getMessages, numberFmt } from '@/lib/i18n';
import { brandName, stockLabel, vehicleName, type Crumb } from '@/lib/labels';
import { homePath, listingPath, pathInLang, productPath, staticPath, targetPath, listVehicles, type Resolved } from '@/lib/route';
import { abs, jsonLd } from '@/lib/seo';
import { STOCK_COUNTRIES, type StockCountryCode } from '@/data/taxonomy';
import { TARGET_COUNTRIES } from '@/data/countries';
import { VEHICLES, type Vehicle } from '@/data/vehicles';
import { getExtra } from '@/lib/extra';
import { CarArt } from './CarArt';
import { SaveButton, SavedPanel, WhatsAppFloat, type SavedItem } from './Extras';
import { DestSelector, WorldClocks, CurrencySelect, MobileNavToggle, Price, Providers, SearchBox, StockSelector, TrackLink } from './client';

const LISTING_PHOTOS: Record<string, string> = {
  JPDC09857: 'https://umstorage2026.blob.core.windows.net/umimages/6235b35c-c5a3-41f1-8f43-96158ca7650d-3f2bb260-54b7-4eeb-8c5b-8913d458bec7-imgi_2_images.jpeg',
  JPDC09856: 'https://umstorage2026.blob.core.windows.net/umimages/ea9358ea-c33b-40b2-bfcf-3e11f765af8f-77baadf8-3561-4d79-ae8a-9311dccb54e5-imgi_2_images.jpeg',
  JPDC09855: 'https://umstorage2026.blob.core.windows.net/umimages/e960685f-d9b1-4784-a7f3-3f54de788f6a-7a3fec6e-8822-49f7-9c44-9a0a89cf572f-imgi_2_images.jpeg',
  JPDC09854: 'https://umstorage2026.blob.core.windows.net/umimages/e8d73049-d626-490b-956e-02de51d48a20-f4efaaf1-4f90-4174-aaf9-bb4b1d9163b6-imgi_2_images.jpeg',
  JPDC09853: 'https://umstorage2026.blob.core.windows.net/umimages/a1c9530f-ca8c-4084-b3db-6f129045fb0d-394949fb-c35f-4b39-8e65-378e0db665a-imgi_2_images.jpeg',
  JPDC09852: 'https://umstorage2026.blob.core.windows.net/umimages/80d423d1-a6e4-4fac-93aa-f92712484949-7403ea0f-eb54-415d-b04b-cf078c61ccdc-imgi_15_images.jpeg',
  JPDC09851: 'https://umstorage2026.blob.core.windows.net/umimages/d777325c-7447-4e6d-986e-1826ba53dcbb-f826334d-8a12-4128-a0b6-f2ae93ef4b91-imgi_2_images.jpeg'
};

const rates = Object.fromEntries(Object.entries(CURRENCIES).map(([k, v]) => [k, { rate: v.rate, symbol: v.symbol, digits: v.digits }]));

export function stockOptionsAll(lang: Lang) {
  const all = { code: 'all', iso: undefined as string | undefined, label: PREF_TEXT[lang].allStock, href: homePath(lang), count: VEHICLES.filter((x) => x.status !== 'sold').length };
  return [all, ...stockOptions(lang)];
}

export function stockOptions(lang: Lang) {
  return STOCK_COUNTRIES.map((s) => ({
    code: s.code,
    iso: s.iso,
    label: stockLabel(lang, s.code),
    href: listingPath(lang, { stock: s.code, filters: {} }),
    count: VEHICLES.filter((x) => x.stockCountry === s.code && x.status !== 'sold').length
  })).filter((o) => o.count > 0);
}

export function Shell({ lang, r, stock, dest = 'global', children }: { lang: Lang; r: Resolved; stock: string; dest?: string; children: React.ReactNode }) {
  const t = getMessages(lang);
  return (
    <Providers rates={rates} lang={lang}>
      <a href="#main" className="skip">{t.common.skip}</a>
      <Header lang={lang} r={r} stock={stock} dest={dest} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <WhatsAppFloat href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(getExtra(lang).float.msg)}`} label={getExtra(lang).float.wa} />
    </Providers>
  );
}

function Logo({ lang }: { lang: Lang }) {
  return (
    <a href={homePath(lang)} className="logo" aria-label="Universal Motors">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="Universal Motors" width={64} height={60} className="logo__img" />
    </a>
  );
}

function Header({ lang, r, stock, dest }: { lang: Lang; r: Resolved; stock: string; dest: string }) {
  const t = getMessages(lang);
  const pt = PREF_TEXT[lang];
  const navStock = (stock === 'all' ? 'japan' : stock) as StockCountryCode;
  const e = getExtra(lang);
  return (
    <header className="hdr">
      <div className="hdr__top">
        <div className="wrap hdr__topin">
          <TrackLink event="click_phone" href={`tel:${COMPANY.phones[0].tel}`} className="hdr__tel">{COMPANY.phones[0].display}</TrackLink>
          <TrackLink event="click_whatsapp" href={`https://wa.me/${COMPANY.whatsapp}`} className="hdr__wa" target="_blank" rel="noopener">WhatsApp</TrackLink>
          <span className="hdr__stock">{e.util.stock} <b>{COMPANY.totalStockLabel}</b></span>
          <WorldClocks items={[{ tz: 'Asia/Tokyo', iso: 'JP', label: pt.tokyo }, { tz: 'Asia/Dubai', iso: 'AE', label: pt.dubai }]} />
          <div className="hdr__sels">
            <StockSelector label={t.selectors.stockCountry} help={t.selectors.stockHelp} options={stockOptionsAll(lang)} initial={stock} />
            <DestSelector label={pt.importingTo} help={pt.destHelp} globalLabel={pt.global} initial={dest} options={TARGET_COUNTRIES.map((c) => ({ slug: c.slug, iso: c.iso, label: countryName(lang, c.iso) })).sort((a, b) => a.label.localeCompare(b.label, lang))} />
            <CurrencySelect label={t.selectors.currency} codes={CURRENCY_CODES} />
            <LanguageSwitcher lang={lang} r={r} />
          </div>
        </div>
      </div>
      <div className="wrap hdr__main">
        <Logo lang={lang} />
        <SearchBox lang={lang} stock={stock} labels={{ placeholder: t.search.placeholder, label: t.search.label, hint: t.search.hint, none: t.search.none, page: t.search.kindPage, archive: t.search.kindArchive, filter: t.search.kindFilter, listing: t.search.kindListing }} />
        <SavedPanel t={e.saved} tc={e.cmp} labels={e.util.saved} />
        <a className="btn btn--primary btn--sm hdr__contact" href={staticPath(lang, 'contact-us')}>{e.nav2.contact}</a>
        <MobileNavToggle label={t.common.menu} />
      </div>
      <nav className="nav" aria-label="Main">
        <div className="wrap nav__in">
          <a href={homePath(lang)}>{e.nav2.home}</a>
          <a href={listingPath(lang, { stock: navStock, condition: 'used', type: 'cars', filters: {} })} className="nav__hl">{e.nav2.inventory}</a>
          <a href={listingPath(lang, { stock: 'japan', condition: 'used', type: 'trucks', filters: {} })}>{t.nav.trucks}</a>
          <a href={listingPath(lang, { stock: 'china', condition: 'used', type: 'machinery', filters: {} })}>{t.nav.machinery}</a>
          <a href={`${homePath(lang)}#destinations`}>{t.nav.destinations}</a>
          <a href={staticPath(lang, 'how-to-buy')}>{e.nav2.howToBuy}</a>
          <a href={staticPath(lang, 'how-to-pay')}>{t.nav.howToPay}</a>
          <a href={staticPath(lang, 'faqs')}>{t.nav.faqs}</a>
          <a href={staticPath(lang, 'testimonials')}>{TESTI_I18N[lang].nav}</a>
          <a href={staticPath(lang, 'about-universal-motors')}>{e.nav2.about}</a>
        </div>
      </nav>
    </header>
  );
}

// Compact country flag tile used by the language menu.
function Flag({ iso, size = 'sm' }: { iso: string; size?: 'sm' | 'md' }) {
  const dimension = size === 'sm' ? { width: 20, height: 14 } : { width: 28, height: 20 };
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/${iso.toLowerCase()}.svg`}
      alt={`${iso} flag`}
      width={dimension.width}
      height={dimension.height}
      loading="lazy"
      style={{ ...dimension, display: 'inline-block', objectFit: 'cover', borderRadius: 2, flexShrink: 0, verticalAlign: 'middle' }}
    />
  );
}

// Language switcher: links to the SAME page in the other language (report p.18). Pure HTML, no JS.
function LanguageSwitcher({ lang, r }: { lang: Lang; r: Resolved }) {
  const t = getMessages(lang);
  return (
    <details className="dd lang">
      <summary className="dd__btn"><span className="sel__label">{t.selectors.language}</span><span className="flagname"><Flag iso={({ en: 'GB', fr: 'FR', es: 'ES', pt: 'PT', sw: 'KE', de: 'DE', nl: 'NL', pl: 'PL' } as Record<Lang, string>)[lang]} size="sm" /><span>{LANG_META[lang].native}</span></span></summary>
      <div className="dd__menu">
        {LANGS.map((l) => {
          const p = pathInLang(r, l);
          return p ? (
            <a key={l} href={p} hrefLang={l} lang={l} className={l === lang ? 'is-active' : ''}><span className="lang__option"><Flag iso={({ en: 'GB', fr: 'FR', es: 'ES', pt: 'PT', sw: 'KE', de: 'DE', nl: 'NL', pl: 'PL' } as Record<Lang, string>)[l]} size="sm" /><span>{LANG_META[l].native}</span></span><span className="dd__code">{l.toUpperCase()}</span></a>
          ) : (
            <span key={l} className="is-disabled" title={t.selectors.notPublished} lang={l}>{LANG_META[l].native}<span className="dd__code">{l.toUpperCase()}</span></span>
          );
        })}
      </div>
    </details>
  );
}

function Footer({ lang }: { lang: Lang }) {
  const t = getMessages(lang);
  const featured = ['kenya', 'tanzania', 'uganda', 'zambia', 'zimbabwe', 'jamaica', 'ghana', 'united-kingdom'];
  return (
    <footer className="ftr">
      <div className="wrap ftr__grid">
        <div>
          <Logo lang={lang} />
          <p className="ftr__tag">{t.footer.tagline}</p>
          <p className="ftr__hours">{t.footer.hours}</p>
          <ul className="ftr__contact">
            {COMPANY.phones.slice(0, 3).map((p) => <li key={p.tel}><a href={`tel:${p.tel}`}>{p.display}</a></li>)}
            <li><a href={`mailto:${COMPANY.email.sales}`}>{COMPANY.email.sales}</a></li>
          </ul>
        </div>
        <div>
          <h3>{t.footer.stock}</h3>
          <ul>{stockOptions(lang).map((o) => <li key={o.code}><a href={o.href}>{o.label}</a></li>)}</ul>
        </div>
        <div>
          <h3>{t.footer.destinations}</h3>
          <ul>{featured.map((s) => { const c = TARGET_COUNTRIES.find((x) => x.slug === s)!; return <li key={s}><a href={targetPath(lang, c)}>{countryName(lang, c.iso)}</a></li>; })}</ul>
        </div>
        <div>
          <h3>{t.footer.help}</h3>
          <ul>
            <li><a href={staticPath(lang, 'how-to-buy')}>{t.nav.howToBuy}</a></li>
            <li><a href={staticPath(lang, 'how-to-pay')}>{t.nav.howToPay}</a></li>
            <li><a href={staticPath(lang, 'faqs')}>{t.nav.faqs}</a></li>
            <li><a href={staticPath(lang, 'contact-us')}>{t.nav.contact}</a></li>
          </ul>
          <h3>{t.footer.company}</h3>
          <ul>
            <li><a href={staticPath(lang, 'about-universal-motors')}>{t.nav.about}</a></li>
            <li><a href={staticPath(lang, 'about-universal-motors', 'company-profile')}>{t.nav.companyProfile}</a></li>
            <li><a href={staticPath(lang, 'global-offices')}>{t.nav.offices}</a></li>
            <li><a href={staticPath('en', 'privacy-policy')} hrefLang="en">{t.nav.privacy}</a></li>
            <li><a href={staticPath('en', 'terms-of-service')} hrefLang="en">{t.nav.terms}</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap ftr__legal">{fmt(t.footer.rights, { year: 2026 })}</div>
    </footer>
  );
}

// Visible, linked breadcrumbs + BreadcrumbList that matches the trail exactly (report p.11).
export function Breadcrumbs({ lang, crumbs }: { lang: Lang; crumbs: Crumb[] }) {
  if (!crumbs.length) return null;
  const t = getMessages(lang);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, ...(c.href ? { item: abs(c.href) } : {}) }))
  };
  return (
    <nav className="crumbs" aria-label={t.common.breadcrumb}>
      <ol className="wrap">
        {crumbs.map((c, i) => (
          <li key={i}>{c.href ? <a href={c.href}>{c.name}</a> : <span aria-current="page">{c.name}</span>}</li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </nav>
  );
}

export function VehicleCard({ lang, x }: { lang: Lang; x: Vehicle }) {
  const t = getMessages(lang);
  const e = getExtra(lang);
  const name = vehicleName(x);
  const meta = [
    x.mileageKm !== undefined ? `${numberFmt(lang, x.mileageKm)} km` : x.hours !== undefined ? `${numberFmt(lang, x.hours)} h` : null,
    x.engineCc ? `${numberFmt(lang, x.engineCc)} cc` : null,
    x.transmission ? (t.filters.values as Record<string, string>)[x.transmission] : null,
    (t.filters.values as Record<string, string>)[x.fuel]
  ].filter(Boolean);
  const item: SavedItem = { id: x.stockId, url: productPath(lang, x), name, price: x.priceUsd, origin: stockLabel(lang, x.stockCountry), year: x.year, spec: [meta[0] as string, x.engineCc ? `${numberFmt(lang, x.engineCc)} cc` : '', x.transmission ? (t.filters.values as Record<string, string>)[x.transmission] : '', (t.filters.values as Record<string, string>)[x.fuel], (t.filters.values as Record<string, string>)[x.steering]] };
  return (
    <article className="vcard">
      <SaveButton item={item} t={e.card} className="vcard__save" />
      <a href={productPath(lang, x)} className="vcard__link">
        <div className="vcard__img">
          {LISTING_PHOTOS[x.stockId] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="vcard__photo" src={LISTING_PHOTOS[x.stockId]} alt={`${name} ${x.year}`} loading="lazy" decoding="async" />
          ) : (
            <CarArt body={x.body} colour={x.colour} label={`${name} ${x.year} – ${(t.bodies as Record<string, string>)[x.body]}`} />
          )}
          {x.status !== 'available' && <span className={`tag tag--${x.status}`}>{x.status === 'sold' ? t.common.sold : t.common.reserved}</span>}
          <span className="vcard__flag">{stockLabel(lang, x.stockCountry)}</span>
          {x.status === 'available' && <span className="tag tag--used">{t.conditions[x.condition]}</span>}
        </div>
        <div className="vcard__body">
          <h3>{name} <span>{x.year}</span></h3>
          <p className="vcard__meta">{meta.join(' · ')}</p>
          <div className="vcard__foot">
            <Price usd={x.priceUsd} onRequest={t.common.priceOnRequest} indicativeLabel={t.common.indicative} />
            <code className="vcard__id">{x.stockId}</code>
          </div>
          <span className="vcard__more">{e.card.view} →</span>
        </div>
      </a>
    </article>
  );
}

export function VehicleGrid({ lang, items }: { lang: Lang; items: Vehicle[] }) {
  return <div className="vgrid">{items.map((x) => <VehicleCard key={x.stockId} lang={lang} x={x} />)}</div>;
}

export function ItemListLd({ lang, items }: { lang: Lang; items: Vehicle[] }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.slice(0, 30).map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(productPath(lang, x)), name: `${vehicleName(x)} ${x.year}` }))
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />;
}

export { brandName };
