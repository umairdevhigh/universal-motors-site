import type { Lang } from '@/lib/config';
import { countryName, getMessages } from '@/lib/i18n';
import { TARGET_COUNTRIES } from '@/data/countries';
import { STOCK_COUNTRIES } from '@/data/taxonomy';
import { listingPath, listVehicles, type Scope } from '@/lib/route';
import type { TargetCountry } from '@/data/countries';

export function formLabels(lang: Lang): Record<string, string> {
  return { ...getMessages(lang).form };
}
export function formCountries(lang: Lang) {
  return TARGET_COUNTRIES.map((c) => ({ slug: c.slug, name: countryName(lang, c.iso), ports: c.ports }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
}

/** Stock-country switcher entries: one per stock country that has vehicles for the current context
 *  (optionally limited to what a target country accepts). Each link keeps the visitor's condition/type
 *  when that combination has stock, otherwise steps up to the nearest page that does (never a 404). */
export function stockSwitch(lang: Lang, target: TargetCountry | undefined, keep: { condition?: Scope['condition']; type?: Scope['type']; owner?: Scope['owner'] }, preferCars = false) {
  return STOCK_COUNTRIES.map((s) => {
    const all = listVehicles({ stock: s.code, owner: keep.owner, filters: {} }, target);
    if (!all.length) return null;
    const tryScopes: Scope[] = [];
    const cond = keep.condition || (all.some((x) => x.condition === 'used') ? 'used' : 'new');
    const type = keep.type || (preferCars ? 'cars' : undefined);
    if (type) tryScopes.push({ stock: s.code, owner: keep.owner, condition: cond, type, filters: {} });
    tryScopes.push({ stock: s.code, owner: keep.owner, condition: cond, filters: {} }, { stock: s.code, owner: keep.owner, filters: {} });
    const sc = tryScopes.find((x) => listVehicles(x, target).length) || tryScopes[tryScopes.length - 1];
    return { code: s.code, count: all.length, href: listingPath(lang, sc, target) };
  }).filter(Boolean) as { code: string; count: number; href: string }[];
}
