import { COMPANY, type Lang } from '@/lib/config';
import { countryName, fmt, getMessages, numberFmt } from '@/lib/i18n';
import { breadcrumbs, stockOrigin, vehicleName } from '@/lib/labels';
import { allowedFor, productPath, targetPath, type Resolved } from '@/lib/route';
import { abs, jsonLd } from '@/lib/seo';
import { TARGET_COUNTRIES } from '@/data/countries';
import { VEHICLES, type Vehicle } from '@/data/vehicles';
import { DUTIES, FREIGHT_USD, NOW_YEAR } from '@/data/duties';
import { listingDescription } from '@/lib/content';
import { getExtra } from '@/lib/extra';
import { CarArt } from '../CarArt';
import { DestinationPanel, SaveButton, StickyBar, type DestOption, type SavedItem } from '../Extras';
import { CopyButton, EnquiryForm, Price, TrackLink, TrackView } from '../client';
import { Breadcrumbs, VehicleGrid } from '../ui';
import { formCountries, formLabels } from './shared';

type P = Extract<Resolved, { kind: 'product' }>;

export function similarTo(x: Vehicle) {
  return VEHICLES.filter((y) => y.stockId !== x.stockId && y.status !== 'sold' && y.type === x.type && (y.model === x.model || y.body === x.body))
    .sort((a, b) => Number(b.model === x.model) - Number(a.model === x.model) || Math.abs(a.year - x.year) - Math.abs(b.year - x.year))
    .slice(0, 4);
}

export function ProductView({ lang, r }: { lang: Lang; r: P }) {
  const t = getMessages(lang);
  const ex = getExtra(lang);
  const p2 = ex.prod;
  const x = r.vehicle;
  const name = vehicleName(x);
  const v = t.filters.values as Record<string, string>;
  const rows: [string, string][] = [
    [t.product.stockId, x.stockId],
    [p2.manufactured, String(x.year)],
    x.mileageKm !== undefined ? [t.product.mileage, `${numberFmt(lang, x.mileageKm)} km`] : [t.product.hours, `${numberFmt(lang, x.hours || 0)} h`],
    ...(x.engineCc ? [[t.product.engine, `${numberFmt(lang, x.engineCc)} cc`] as [string, string]] : []),
    ...(x.transmission ? [[t.product.transmission, v[x.transmission]] as [string, string]] : []),
    [t.product.fuel, v[x.fuel]],
    [t.product.drivetrain, v[x.drivetrain]],
    [t.product.steering, v[x.steering]],
    ...(x.colour ? [[t.product.colour, v[x.colour]] as [string, string]] : []),
    ...(x.doors ? [[t.product.doorsSeats, `${x.doors} / ${x.seats}`] as [string, string]] : []),
    [t.product.body, (t.bodies as Record<string, string>)[x.body]],
    [t.product.location, stockOrigin(lang, x.stockCountry)]
  ];
  const eligible = TARGET_COUNTRIES.filter((c) => allowedFor(x, c));
  const wa = `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(`${fmt(t.product.whatsappText, { stockId: x.stockId, name, year: x.year })} ${abs(productPath(lang, x))}${x.priceUsd != null ? ` USD ${x.priceUsd}` : ''}`)}`;
  const similar = similarTo(x);
  const dests: DestOption[] = TARGET_COUNTRIES.map((c) => {
    const ageRule = c.rules.find((q) => q.k === 'age') as { years: number } | undefined;
    const duty = DUTIES[c.slug];
    return {
      slug: c.slug, name: countryName(lang, c.iso), transit: c.transitDays, port: c.ports[0], freight: FREIGHT_USD[c.region],
      limit: ageRule ? ageRule.years : null, lhdOnly: c.rules.some((q) => q.k === 'lhdOnly'), canada15: c.rules.some((q) => q.k === 'canada15'),
      rates: duty ? duty.rates(x, NOW_YEAR - x.year) : null, verified: duty?.verified ?? false, note: duty?.note ?? ''
    };
  }).sort((a, b) => a.name.localeCompare(b.name, lang));
  const saveItem: SavedItem = {
    id: x.stockId, url: productPath(lang, x), name, price: x.priceUsd, origin: stockOrigin(lang, x.stockCountry), year: x.year,
    spec: [x.mileageKm !== undefined ? `${numberFmt(lang, x.mileageKm)} km` : `${numberFmt(lang, x.hours || 0)} h`, x.engineCc ? `${numberFmt(lang, x.engineCc)} cc` : '', x.transmission ? v[x.transmission] : '', v[x.fuel], v[x.steering]]
  };
  const desc = lang === 'en' ? listingDescription(x) : '';
  const waCost = `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(`${fmt(t.product.whatsappText, { stockId: x.stockId, name, year: x.year })} ${abs(productPath(lang, x))}${x.priceUsd != null ? ` USD ${x.priceUsd}` : ''}`)}`;
  const waAsk = (item: string) => `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(`${fmt(t.product.whatsappText, { stockId: x.stockId, name, year: x.year })} ${item}`)}`;

  const ld = {
    '@context': 'https://schema.org',
    '@type': ['Product', 'Car'],
    name: `${name} ${x.year}`,
    sku: x.stockId,
    brand: { '@type': 'Brand', name: name.split(' ')[0] },
    model: x.modelName,
    vehicleModelDate: String(x.year),
    bodyType: (t.bodies as Record<string, string>)[x.body],
    fuelType: v[x.fuel],
    ...(x.mileageKm !== undefined ? { mileageFromOdometer: { '@type': 'QuantitativeValue', value: x.mileageKm, unitCode: 'KMT' } } : {}),
    ...(x.engineCc ? { vehicleEngine: { '@type': 'EngineSpecification', engineDisplacement: { '@type': 'QuantitativeValue', value: x.engineCc, unitCode: 'CMQ' } } } : {}),
    ...(x.transmission ? { vehicleTransmission: v[x.transmission] } : {}),
    ...(x.colour ? { color: v[x.colour] } : {}),
    steeringPosition: x.steering === 'right-hand' ? 'https://schema.org/RightHandDriving' : 'https://schema.org/LeftHandDriving',
    itemCondition: x.condition === 'new' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition',
    url: abs(productPath(lang, x)),
    ...(x.priceUsd != null ? {
      offers: {
        '@type': 'Offer', price: x.priceUsd, priceCurrency: 'USD', url: abs(productPath(lang, x)),
        availability: x.status === 'sold' ? 'https://schema.org/SoldOut' : x.status === 'reserved' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: COMPANY.name }
      }
    } : {})
  };

  return (
    <>
      <TrackView event="view_item" params={{ vehicle_stock_id: x.stockId, vehicle_origin: x.stockCountry, value: x.priceUsd, currency: 'USD' }} />
      <Breadcrumbs lang={lang} crumbs={breadcrumbs(lang, r)} />
      <article className="wrap product">
        {x.status === 'sold' && <p className="alert alert--sold">{t.product.soldNote}</p>}
        {x.status === 'reserved' && <p className="alert">{t.product.reservedNote}</p>}
        <div className="product__top">
          <div className="product__media">
            {x.imageUrl ? <img className="product__photo" src={x.imageUrl} alt={`${name} ${x.year}`} loading="eager" decoding="async" /> : <CarArt body={x.body} colour={x.colour} label={`${name} ${x.year}`} />}
            {x.demo && <p className="note">{t.product.sampleNote}</p>}
          </div>
          <div className="product__info">
            <p className="eyebrow">{stockOrigin(lang, x.stockCountry)} · {(t.bodies as Record<string, string>)[x.body]}{x.stockOwner === 'dealers' ? ' · Dealer Stock' : ''}</p>
            <h1>{name} {x.year}</h1>
            <div className="product__id"><code>{x.stockId}</code><CopyButton text={x.stockId} label={t.product.copy} done={t.product.copied} /><SaveButton item={saveItem} t={ex.card} className="save--lg" /></div>
            <div className="product__price">
              <span className="product__fob">{t.product.price}</span>
              <Price usd={x.priceUsd} onRequest={t.common.priceOnRequest} indicativeLabel={t.common.indicative} />
              <small>{t.common.indicative}</small>
            </div>
            <div className="product__cta">
              <a className="btn btn--primary" href="#enquiry">{t.product.enquire}</a>
              <TrackLink event="click_whatsapp" params={{ vehicle_stock_id: x.stockId }} href={wa} className="btn btn--wa" target="_blank" rel="noopener">{t.product.whatsapp}</TrackLink>
              <TrackLink event="click_phone" params={{ vehicle_stock_id: x.stockId }} href={`tel:${COMPANY.phones[0].tel}`} className="btn btn--ghost">{t.product.call}</TrackLink>
            </div>
            <p className="product__insp">{t.product.inspection}</p>
          </div>
        </div>

        <section className="product__specs">
          <h2>{t.product.specs}</h2>
          <dl className="specs">{rows.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl>
        </section>

        {desc && <section><p className="listing-desc">{desc}</p></section>}

        <DestinationPanel t={p2} vehicle={{ stockId: x.stockId, priceUsd: x.priceUsd, type: x.type, year: x.year, steering: x.steering }} dests={dests} waBase={waCost} sale={x.status !== 'sold'} />

        <section className="panel" id="verify" aria-labelledby="verifyh">
          <h2 id="verifyh">{p2.verify}</h2>
          <p className="muted">{p2.verifyLead}</p>
          <ul className="vpack">
            {p2.verifyItems.map((it) => (
              <li key={it}><span>{it}</span><TrackLink event="view_verification_pack" params={{ vehicle_stock_id: x.stockId, item: it }} href={waAsk(it)} className="vpack__ask" target="_blank" rel="noopener">{p2.ask}</TrackLink></li>
            ))}
          </ul>
          <p className="small"><b>{p2.legalSeller}:</b> {COMPANY.name}</p>
        </section>

        <section className="panel panel--warn" aria-labelledby="payh">
          <h2 id="payh">{p2.payment}</h2>
          <p>{p2.paymentText}</p>
        </section>

        <section aria-labelledby="tlh">
          <h2 id="tlh">{p2.timeline}</h2>
          <ol className="timeline">{[p2.tl1, p2.tl2, p2.tl3, p2.tl4, p2.tl5].map((s2) => <li key={s2}>{s2}</li>)}</ol>
        </section>

        {eligible.length > 0 && (
          <section>
            <h2>{t.product.eligibleFor}</h2>
            <ul className="pills">
              {eligible.map((c) => {
                const l = lang;
                return <li key={c.slug}><a href={targetPath(l, c)}>{countryName(lang, c.iso)}</a></li>;
              })}
            </ul>
          </section>
        )}

        {similar.length > 0 && (
          <section>
            <h2>{t.product.similar}</h2>
            <VehicleGrid lang={lang} items={similar} />
          </section>
        )}

        <section id="enquiry" className="panel">
          <h2>{t.form.title}</h2>
          <EnquiryForm labels={formLabels(lang)} countries={formCountries(lang)} vehicle={x.stockId} lang={lang} source={productPath(lang, x)} />
        </section>
      </article>
      <StickyBar wa={wa} label={name} cost={p2.stickyTotal} stockId={x.stockId} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
