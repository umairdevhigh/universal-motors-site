import type { Lang } from '@/lib/config';
import { countryName, getMessages } from '@/lib/i18n';
import { TARGET_COUNTRIES } from '@/data/countries';
import { STOCK_COUNTRIES } from '@/data/taxonomy';
import { listingPath, listVehicles, type Scope } from '@/lib/route';
import type { TargetCountry } from '@/data/countries';
import { PREF_TEXT } from '@/lib/prefsText';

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
  const choices = [
    { code: 'all' as const, count: listVehicles({ stock: 'all', owner: keep.owner, filters: {} }, target).length },
    ...STOCK_COUNTRIES.map((s) => ({ code: s.code, count: listVehicles({ stock: s.code, owner: keep.owner, filters: {} }, target).length }))
  ];
  return choices.map((choice) => {
    if (!choice.count) return null;
    const tryScopes: Scope[] = [];
    if (keep.condition) {
      if (keep.type) tryScopes.push({ stock: choice.code, owner: keep.owner, condition: keep.condition, type: keep.type, filters: {} });
      tryScopes.push({ stock: choice.code, owner: keep.owner, condition: keep.condition, filters: {} });
    }
    tryScopes.push({ stock: choice.code, owner: keep.owner, filters: {} });
    const sc = tryScopes.find((x) => listVehicles(x, target).length) || tryScopes[tryScopes.length - 1];
    return { code: choice.code, count: choice.count, label: choice.code === 'all' ? PREF_TEXT[lang].allStock : undefined, href: listingPath(lang, sc, target) };
  }).filter(Boolean) as { code: 'all' | (typeof STOCK_COUNTRIES)[number]['code']; count: number; label?: string; href: string }[];
}
