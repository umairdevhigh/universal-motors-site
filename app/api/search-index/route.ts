import { NextResponse } from 'next/server';
import { isLang, type Lang } from '@/lib/config';
import { countryName, getMessages } from '@/lib/i18n';
import { brandName, filterValueLabel, modelName, stockLabel, vehicleName } from '@/lib/labels';
import { allSearchListings, pagesFor } from '@/lib/pages';
import { pathInLang } from '@/lib/route';
import { headingFor } from '@/components/views/Listing';
import { staticContent } from '@/components/views/Static';
import { stockByCode } from '@/data/taxonomy';
import type { Vehicle } from '@/data/vehicles';

/** Data-connected search (report p.15): suggestions are links to pages that already exist.
 *  Nothing typed here ever becomes a URL. */
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Searchable attributes of a vehicle in the visitor's language AND English (colour, fuel,
 *  transmission, drive, steering, condition, type, body), so "white", "diesel", "automatic",
 *  "4wd", "new" or "right hand" find every matching vehicle, not just the pages named after them. */
function attrs(x: Vehicle, lang: Lang) {
  const out: string[] = [];
  for (const l of lang === 'en' ? (['en'] as Lang[]) : ([lang, 'en'] as Lang[])) {
    const m = getMessages(l);
    for (const k of ['colour', 'fuel', 'transmission', 'drivetrain', 'steering'] as const) {
      const v = x[k];
      if (v) out.push(filterValueLabel(l, k, v as never), String(v).replace(/-/g, ' '));
    }
    out.push(m.conditions[x.condition], (m.types as Record<string, string>)[x.type], brandName(x.brand));
  }
  out.push(x.condition, x.type, x.body.replace(/-/g, ' '));
  return out.filter(Boolean).join(' ');
}

function build(lang: Lang) {
  const t = getMessages(lang);
  // Country-scoped ladders are reachable from each country page; only their top levels are
  // suggested so model searches surface the stock pages and vehicles first.
  const base = pagesFor(lang);
  const have = new Set(base.map((p) => p.path));
  const extra = allSearchListings().map((r) => ({ r, path: pathInLang(r, lang)! })).filter((p) => p.path && !have.has(p.path));
  return [...base, ...extra].filter(({ r }) => !(r.kind === 'listing' && r.target && (r.scope.brand || r.scope.body || r.scope.filters.model))).map(({ r, path }) => {
    switch (r.kind) {
      case 'home': return { k: 'page', t: 'Universal Motors', u: path, w: norm('universal motors home') };
      case 'static': { const c = staticContent(lang, r); return { k: 'page', t: c.title, u: path, w: norm(c.title + ' ' + c.description) }; }
      case 'target': { const n = countryName(lang, r.target.iso); return { k: 'page', t: n, s: r.target.ports.join(', '), u: path, w: norm(`${n} ${countryName('en', r.target.iso)} ${r.target.ports.join(' ')} ${r.target.slug}`) }; }
      case 'listing': {
        const h = headingFor(lang, r);
        const f = r.scope.filters;
        const isFilter = Object.keys(f).some((k) => k !== 'model');
        const extra = [r.scope.brand && brandName(r.scope.brand), f.model && modelName(f.model), r.target && countryName(lang, r.target.iso), stockLabel(lang, r.scope.stock), ...Object.entries(f).map(([k, v]) => filterValueLabel(lang, k, v as any))].filter(Boolean).join(' ');
        return { k: isFilter ? 'filter' : 'archive', t: h, u: path, c: r.scope.stock, w: norm(`${h} ${extra} ${path.replace(/[/-]/g, ' ')}`) };
      }
      case 'product': {
        const x = r.vehicle;
        const n = `${vehicleName(x)} ${x.year}`;
        return { k: 'listing', t: n, s: `${x.stockId} · ${stockLabel(lang, x.stockCountry)}${x.status === 'sold' ? ' · ' + t.common.sold : ''}`, u: path, c: x.stockCountry, w: norm(`${n} ${x.stockId} ${x.model} ${(t.bodies as Record<string, string>)[x.body]} ${stockByCode(x.stockCountry)!.slug} ${attrs(x, lang)}`) };
      }
      default: return null;
    }
  }).filter(Boolean);
}

export const dynamic = 'force-dynamic'; // depends on ?lang=; CDN caches per query string via s-maxage
export function GET(req: Request) {
  const l = new URL(req.url).searchParams.get('lang') || 'en';
  const lang = isLang(l) ? l : 'en';
  return NextResponse.json(build(lang), { headers: { 'cache-control': 'public, max-age=300, s-maxage=3600', 'x-robots-tag': 'noindex' } });
}
