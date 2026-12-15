import type { Lang } from './config';
import en, { type Messages } from '@/messages/en';
import fr from '@/messages/fr';
import es from '@/messages/es';
import pt from '@/messages/pt';
import sw from '@/messages/sw';
import de from '@/messages/de';
import nl from '@/messages/nl';
import pl from '@/messages/pl';

const ALL: Record<Lang, Messages> = { en, fr, es, pt, sw, de, nl, pl };
export const getMessages = (l: Lang): Messages => ALL[l];
export type { Messages };

export function fmt(tpl: string, vars: Record<string, string | number | undefined> = {}) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

const dn = new Map<Lang, Intl.DisplayNames>();
export function countryName(lang: Lang, iso: string): string {
  if (!dn.has(lang)) dn.set(lang, new Intl.DisplayNames([lang], { type: 'region' }));
  try {
    return dn.get(lang)!.of(iso) || iso;
  } catch {
    return iso;
  }
}

// Country-name prepositions that a single template cannot express.
const FR_IN: Record<string, string> = {
  KE: 'au Kenya', SN: 'au Sénégal', CM: 'au Cameroun', BJ: 'au Bénin', TG: 'au Togo', GA: 'au Gabon', CA: 'au Canada',
  GH: 'au Ghana', MW: 'au Malawi', BW: 'au Botswana', MZ: 'au Mozambique', ZW: 'au Zimbabwe', CL: 'au Chili',
  PY: 'au Paraguay', BZ: 'au Belize', SR: 'au Suriname', GB: 'au Royaume-Uni', NL: 'aux Pays-Bas', BS: 'aux Bahamas',
  CI: 'en Côte d’Ivoire', CD: 'en République démocratique du Congo', CG: 'en République du Congo', TN: 'en Tunisie',
  FR: 'en France', DE: 'en Allemagne', PL: 'en Pologne', IE: 'en Irlande', TZ: 'en Tanzanie', UG: 'en Ouganda',
  ZM: 'en Zambie', NA: 'en Namibie', AO: 'en Angola', SL: 'en Sierra Leone', GY: 'au Guyana', JM: 'en Jamaïque',
  TT: 'à Trinité-et-Tobago', BB: 'à la Barbade', AG: 'à Antigua-et-Barbuda', GD: 'à la Grenade', LC: 'à Sainte-Lucie',
  VC: 'à Saint-Vincent-et-les-Grenadines', DO: 'en République dominicaine', MF: 'à Saint-Martin'
};
const FR_TO: Record<string, string> = Object.fromEntries(
  Object.entries(FR_IN).map(([k, v]) => [k, v.replace(/^au /, 'vers le ').replace(/^aux /, 'vers les ').replace(/^en /, 'vers ').replace(/^à la /, 'vers la ').replace(/^à /, 'vers ')])
);
const PL_IN: Record<string, string> = { PL: 'w Polsce' };
const PL_TO: Record<string, string> = { PL: 'do Polski' };

export function inCountry(lang: Lang, iso: string) {
  if (lang === 'fr' && FR_IN[iso]) return FR_IN[iso];
  if (lang === 'pl' && PL_IN[iso]) return PL_IN[iso];
  return fmt(ALL[lang].common.inCountry, { country: countryName(lang, iso) });
}
export function toCountry(lang: Lang, iso: string) {
  if (lang === 'fr' && FR_TO[iso]) return FR_TO[iso];
  if (lang === 'pl' && PL_TO[iso]) return PL_TO[iso];
  return fmt(ALL[lang].common.toCountry, { country: countryName(lang, iso) });
}

export function numberFmt(lang: Lang, n: number) {
  return new Intl.NumberFormat(lang === 'sw' ? 'sw-KE' : lang).format(n);
}
export function listFmt(lang: Lang, items: string[]) {
  try {
    return new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }).format(items);
  } catch {
    return items.join(', ');
  }
}
