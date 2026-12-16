import { LANGS, type Lang } from './config';
import { listingSitemapApproved, listVehicles, pathInLang, type Resolved, type Scope } from './route';
import { countryLangs, TARGET_COUNTRIES } from '@/data/countries';
import { COLOURS, DRIVETRAIN, FUEL, STATIC_PAGES, STATIC_SUBPAGES, STEERING, TRANSMISSION } from '@/data/taxonomy';
import { VEHICLES } from '@/data/vehicles';
import { allowedFor, scopeSegments, sitemapLangs } from './route';

/** Every crawlable, indexable page of the site, as resolver objects in English (pathInLang
 *  derives the other languages). Used by sitemaps and the search index so that neither ever
 *  invents a URL the resolver would not serve. */
export type Kind = 'landing' | 'stock' | 'vehicles';
export interface PageEntry { kind: Kind; r: Resolved }

const DEPTHS = ['stock', 'condition', 'type', 'brand', 'body', 'model'] as const;
const OPTION_VALUES: [keyof Scope['filters'], readonly string[]][] = [
  ['steering', STEERING], ['transmission', TRANSMISSION], ['drivetrain', DRIVETRAIN], ['fuel', FUEL], ['colour', COLOURS]
];

function scopeOf(x: (typeof VEHICLES)[number], d: (typeof DEPTHS)[number]): Scope {
  const n = DEPTHS.indexOf(d);
  return { stock: x.stockCountry, condition: n >= 1 ? x.condition : undefined, type: n >= 2 ? x.type : undefined, brand: n >= 3 ? x.brand : undefined, body: n >= 4 ? x.body : undefined, filters: n >= 5 ? { model: x.model } : {} };
}

let cache: PageEntry[] | null = null;
export function allPages(): PageEntry[] {
  if (cache) return cache;
  const out: PageEntry[] = [];
  out.push({ kind: 'landing', r: { kind: 'home', lang: 'en' } });
  for (const p of STATIC_PAGES) {
    out.push({ kind: 'landing', r: { kind: 'static', lang: 'en', page: p } });
    for (const sub of STATIC_SUBPAGES[p] || []) out.push({ kind: 'landing', r: { kind: 'static', lang: 'en', page: p, sub } });
  }
  for (const t of TARGET_COUNTRIES) out.push({ kind: 'landing', r: { kind: 'target', lang: 'en', target: t } });

  const seen = new Set<string>();
  const addListing = (scope: Scope, target?: (typeof TARGET_COUNTRIES)[number]) => {
    const key = (target?.slug || '') + '/' + scopeSegments(scope).join('/');
    if (seen.has(key)) return;
    seen.add(key);
    const r: Extract<Resolved, { kind: 'listing' }> = { kind: 'listing', lang: 'en', scope, target };
    if (listingSitemapApproved(r, listVehicles(scope, target).length)) out.push({ kind: 'stock', r });
  };
  const live = VEHICLES.filter((x) => x.status !== 'sold');
  for (const x of live) for (const d of DEPTHS) addListing(scopeOf(x, d));
  // Pattern B (Make + Body Type + one option filter) and Pattern A (Make + Model + option filter)
  for (const x of live) for (const d of ['body', 'model'] as const) {
    const base = scopeOf(x, d);
    for (const [k] of OPTION_VALUES) {
      const v = x[k as 'steering'] as string | undefined;
      if (v) addListing({ ...base, filters: { [k]: v } });
    }
  }
  for (const t of TARGET_COUNTRIES) for (const x of live.filter((y) => allowedFor(y, t))) for (const d of DEPTHS) addListing(scopeOf(x, d), t);

  for (const x of VEHICLES) out.push({ kind: 'vehicles', r: { kind: 'product', lang: 'en', vehicle: x } });
  cache = out;
  return out;
}

/** Every NON-EMPTY stock-country listing page that the site serves (200), including filter pages that
 *  are noindex or below the sitemap gate (e.g. /japan-stock/used/cars/toyota/white/). The site search
 *  uses this so visitors can reach every real page; sitemaps still use allPages() only. */
let searchCache: Resolved[] | null = null;
export function allSearchListings(): Resolved[] {
  if (searchCache) return searchCache;
  const seen = new Set<string>();
  const out: Resolved[] = [];
  const add = (scope: Scope) => {
    const key = scopeSegments(scope).join('/');
    if (seen.has(key)) return;
    seen.add(key);
    if (!listVehicles(scope).length) return;
    out.push({ kind: 'listing', lang: 'en', scope });
  };
  for (const x of VEHICLES.filter((y) => y.status !== 'sold')) {
    for (const d of DEPTHS) add(scopeOf(x, d));
    for (const d of ['brand', 'body', 'model'] as const) for (const [k] of OPTION_VALUES) {
      const v = x[k as 'steering'] as string | undefined;
      if (v) { const b = scopeOf(x, d); add({ ...b, filters: { ...b.filters, [k]: v } }); }
    }
  }
  return (searchCache = out);
}

export function pagesFor(lang: Lang, kind?: Kind) {
  return allPages().filter((p) => (!kind || p.kind === kind) && sitemapLangs(p.r).includes(lang))
    .map((p) => ({ ...p, path: pathInLang(p.r, lang)! }));
}

export { LANGS, countryLangs };
