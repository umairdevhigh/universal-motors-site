// Automated SEO content for every listing, following the SEO Content Guidelines report (Nov 2026):
// meta title <= 75 chars, meta description <= 200 chars, 50 to 80 word listing description in three
// rotated formulations, and one ALT text per photo type. Built only from real listing fields; missing
// values are left out. English only: other languages keep the translated templates in messages/*.ts.
import { BRANDS, type StockCountryCode } from '@/data/taxonomy';
import type { Vehicle } from '@/data/vehicles';

const NATIONALITY: Record<StockCountryCode, string> = {
  japan: 'Japanese', uae: 'Emirati', thailand: 'Thai', china: 'Chinese', singapore: 'Singaporean',
  'south-korea': 'South Korean', germany: 'German', uk: 'British', usa: 'American'
} as Record<StockCountryCode, string>;
const COUNTRY: Record<string, string> = { japan: 'Japan', uae: 'the UAE', thailand: 'Thailand', china: 'China', singapore: 'Singapore', 'south-korea': 'South Korea', germany: 'Germany', uk: 'the UK', usa: 'the USA' };
const FUEL: Record<string, string> = { petrol: 'petrol', diesel: 'diesel', 'hybrid-petrol': 'hybrid petrol', 'hybrid-diesel': 'hybrid diesel', electric: 'electric', 'plug-in-hybrid': 'plug-in hybrid' };
const BODY: Record<string, string> = { sedan: 'sedan', hatchback: 'hatchback', suv: 'SUV', 'station-wagon': 'station wagon', 'mini-van': 'mini van', van: 'van', 'pick-up': 'pick-up', coupe: 'coupe', truck: 'truck', excavator: 'excavator' };

const num = (n: number) => new Intl.NumberFormat('en').format(n);
const make = (x: Vehicle) => BRANDS[x.brand]?.name || x.brand;
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const trans = (x: Vehicle) => x.transmission;
const litre = (x: Vehicle) => (x.engineCc ? `${(x.engineCc / 1000).toFixed(1)}L` : '');
const BRAND = 'Universal Motors';

export function metaTitle(x: Vehicle): string {
  const nat = NATIONALITY[x.stockCountry] || '';
  const model = x.modelName;
  const tails = ` for Sale | ${BRAND}`;
  const parts = (o: { trans: boolean; engine: boolean; model: boolean; year: boolean }) =>
    [x.condition === 'new' ? 'New' : 'Used', nat, o.year ? String(x.year) : '', make(x), o.model ? model : '', o.engine ? litre(x) : '', o.trans && trans(x) ? cap(trans(x)!) : ''].filter(Boolean).join(' ') + tails;
  // drop order from the report: transmission, engine, model detail, year, make
  const steps = [
    { trans: true, engine: true, model: true, year: true }, { trans: false, engine: true, model: true, year: true },
    { trans: false, engine: false, model: true, year: true }, { trans: false, engine: false, model: false, year: true },
    { trans: false, engine: false, model: false, year: false }
  ];
  for (const s of steps) { const t = parts(s); if (t.length <= 75) return t; }
  return parts(steps[4]).slice(0, 75);
}

function specList(x: Vehicle) {
  const bits: string[] = [];
  if (x.engineCc) bits.push(`${litre(x)} ${FUEL[x.fuel]} engine`); else bits.push(`${FUEL[x.fuel]} engine`);
  if (trans(x)) bits.push(`${trans(x)} transmission`);
  if (x.mileageKm !== undefined) bits.push(`${num(x.mileageKm)} km mileage`);
  else if (x.hours !== undefined) bits.push(`${num(x.hours)} hours of use`);
  return bits;
}
const join = (a: string[]) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

export function metaDescription(x: Vehicle): string {
  const base = `Explore this ${x.year} ${make(x)} ${x.modelName} from ${COUNTRY[x.stockCountry]?.replace('the ', 'the ') || x.stockCountry}`;
  const sl = specList(x);
  const art = /^(8|11|18|[aeiou])/i.test(sl[0]) ? 'an' : 'a';
  const full = `${base}, with ${art} ${join(sl)}. Enquire with ${BRAND} for details.`;
  if (full.length <= 200) return full;
  const short = `${base}, with ${join(specList(x).slice(0, 2))}. Enquire with ${BRAND}.`;
  return short.length <= 200 ? short : `${base}. Enquire with ${BRAND} for details.`;
}

export function listingDescription(x: Vehicle): string {
  const body = BODY[x.body];
  const colour = x.colour ? `${x.colour} ` : '';
  const where = COUNTRY[x.stockCountry] || x.stockCountry;
  const use = x.mileageKm !== undefined ? `${num(x.mileageKm)} km mileage` : x.hours !== undefined ? `${num(x.hours)} hours of use` : '';
  const eng = x.engineCc ? `${num(x.engineCc)} cc ${FUEL[x.fuel]} engine` : `${FUEL[x.fuel]} engine`;
  const tr = trans(x) ? ` with ${trans(x)} transmission` : '';
  const drive = x.drivetrain === '4wd' ? 'four-wheel drive' : x.drivetrain === '2wd' ? 'two-wheel drive' : '';
  const steer = x.steering === 'right-hand' ? 'right-hand drive' : 'left-hand drive';
  const variant = hash(x.stockId) % 3;
  const v1 = `Explore this ${x.year} ${make(x)} ${x.modelName}, a ${colour}${body} listed in ${where}. Powered by a ${eng}${tr}, ${use ? `this vehicle has recorded ${use}` : 'this vehicle is ready for export'}${drive ? ` and features ${drive}` : ''}. It is ${steer} and carries stock ID ${x.stockId}. Review the vehicle specifications, ask for the verification pack and enquire with ${BRAND} for further details.`;
  const v2 = `This ${x.year} ${make(x)} ${x.modelName} is a ${colour}${body} from ${where}. Main specifications: ${join([eng + tr, use, drive, steer].filter(Boolean))}. Its stock ID is ${x.stockId}. ${BRAND} can send the chassis number, inspection sheet and photos on request, and quote the estimated total cost to your country. Enquire today to reserve it.`;
  const v3 = `Located in ${where}, this ${x.year} ${make(x)} ${x.modelName} is a ${colour}${body} with a ${eng}${tr}${use ? ` and ${use}` : ''}. It is ${steer}${drive ? ` with ${drive}` : ''} and listed under stock ID ${x.stockId}. Ask ${BRAND} for the full specifications, the verification pack and an estimated landed cost, then enquire to arrange shipping.`;
  return [v1, v2, v3][variant].replace(/\s+/g, ' ').replace(/ ,/g, ',');
}

/** ALT text per photo kind (report p.5): exterior, interior, specific component. */
export function altText(x: Vehicle, kind: 'exterior' | 'interior' | 'component', view = 'front exterior view'): string {
  const base = `${x.year} ${make(x)} ${x.modelName}`;
  if (kind === 'exterior') return `${x.colour ? cap(x.colour) + ' ' : ''}${base} ${view}.`;
  return `${base} ${view}.`;
}
export const wordCount = (s: string) => s.trim().split(/\s+/).length;
