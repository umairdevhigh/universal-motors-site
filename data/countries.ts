import type { Lang } from '@/lib/config';
import type { StockCountryCode } from './taxonomy';

// The 43 target countries and territories from the report (p.26 rollout matrix).
// `langs` = primary languages from that matrix. English is also published for every country
// (rollout step 3: "Publish English plus their relevant translations"), so x-default always resolves.
// Any language not listed here returns 404 for that country and is left out of hreflang & sitemaps
// (report p.18: "List a language in the cluster only when that translated page is published").

export type Region = 'east-africa' | 'southern-africa' | 'west-africa' | 'central-africa' | 'north-africa' | 'caribbean' | 'south-america' | 'central-america' | 'north-america' | 'europe';

export type Rule =
  | { k: 'age'; years: number; basis: 'manufacture' | 'registration' }
  | { k: 'ageExcise' }
  | { k: 'agePenalty'; years: number }
  | { k: 'lhdOnly' }
  | { k: 'rhdPreferred' }
  | { k: 'lhdPreferred' }
  | { k: 'preInspection'; body: string }
  | { k: 'freeZoneOnly'; zones: string }
  | { k: 'canada15' }
  | { k: 'euApproval'; authority: string }
  | { k: 'ukIva' }
  | { k: 'irelandVrt' }
  | { k: 'landlocked'; via: string };

export interface TargetCountry {
  slug: string;
  iso: string; // ISO 3166-1 alpha-2 (names come from Intl.DisplayNames in every language)
  region: Region;
  langs: Lang[]; // primary languages (matrix); English is added automatically
  currency: string;
  traffic: 'left' | 'right';
  ports: string[];
  transitDays: [number, number]; // approximate sea transit from Japan, varies by vessel and route
  rules: Rule[];
  popular: string[]; // model slugs in our inventory buyers in this market often ask about
  defaultStock: StockCountryCode; // IP default for the stock-country selector (import protocols)
  research: 'verified-basics' | 'pending'; // import-rule research status (report p.21)
}

const C = (x: TargetCountry) => x;

export const TARGET_COUNTRIES: TargetCountry[] = [
  // ---------- East Africa ----------
  C({ slug: 'kenya', iso: 'KE', region: 'east-africa', langs: ['en', 'sw'], currency: 'KES', traffic: 'left', ports: ['Mombasa'], transitDays: [25, 35], rules: [{ k: 'age', years: 8, basis: 'registration' }, { k: 'preInspection', body: 'QISJ (KEBS-appointed)' }, { k: 'rhdPreferred' }], popular: ['corolla-fielder', 'probox', 'harrier', 'forester', 'demio', 'note', 'vitz'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'tanzania', iso: 'TZ', region: 'east-africa', langs: ['en', 'sw'], currency: 'TZS', traffic: 'left', ports: ['Dar es Salaam'], transitDays: [25, 40], rules: [{ k: 'ageExcise' }, { k: 'preInspection', body: 'TBS-appointed agent' }, { k: 'rhdPreferred' }], popular: ['vitz', 'aqua', 'alphard', 'land-cruiser-prado', 'x-trail', 'hiace-van'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'uganda', iso: 'UG', region: 'east-africa', langs: ['en', 'sw'], currency: 'UGX', traffic: 'left', ports: ['Mombasa', 'Dar es Salaam'], transitDays: [30, 45], rules: [{ k: 'age', years: 15, basis: 'manufacture' }, { k: 'preInspection', body: 'UNBS-appointed agent' }, { k: 'landlocked', via: 'Mombasa or Dar es Salaam' }, { k: 'rhdPreferred' }], popular: ['premio', 'harrier', 'vitz', 'land-cruiser-prado', 'hiace-van'], defaultStock: 'japan', research: 'verified-basics' }),
  // ---------- Southern Africa ----------
  C({ slug: 'zambia', iso: 'ZM', region: 'southern-africa', langs: ['en'], currency: 'ZMW', traffic: 'left', ports: ['Dar es Salaam', 'Durban', 'Walvis Bay'], transitDays: [30, 45], rules: [{ k: 'landlocked', via: 'Dar es Salaam, Durban or Walvis Bay' }, { k: 'rhdPreferred' }], popular: ['corolla-fielder', 'vitz', 'hilux', 'forester', 'land-cruiser-prado'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'zimbabwe', iso: 'ZW', region: 'southern-africa', langs: ['en'], currency: 'USD', traffic: 'left', ports: ['Durban', 'Beira'], transitDays: [30, 45], rules: [{ k: 'age', years: 10, basis: 'manufacture' }, { k: 'landlocked', via: 'Durban or Beira' }, { k: 'rhdPreferred' }], popular: ['aqua', 'fit', 'hilux', 'note', 'corolla-fielder'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'malawi', iso: 'MW', region: 'southern-africa', langs: ['en'], currency: 'MWK', traffic: 'left', ports: ['Dar es Salaam', 'Beira', 'Nacala'], transitDays: [30, 45], rules: [{ k: 'landlocked', via: 'Dar es Salaam, Beira or Nacala' }, { k: 'rhdPreferred' }], popular: ['vitz', 'premio', 'hilux', 'probox'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'botswana', iso: 'BW', region: 'southern-africa', langs: ['en'], currency: 'BWP', traffic: 'left', ports: ['Durban', 'Walvis Bay'], transitDays: [28, 40], rules: [{ k: 'landlocked', via: 'Durban or Walvis Bay' }, { k: 'rhdPreferred' }], popular: ['fit', 'aqua', 'hilux', 'land-cruiser-prado'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'namibia', iso: 'NA', region: 'southern-africa', langs: ['en'], currency: 'NAD', traffic: 'left', ports: ['Walvis Bay'], transitDays: [30, 40], rules: [{ k: 'rhdPreferred' }], popular: ['hilux', 'land-cruiser-prado', 'fit', 'aqua'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'mozambique', iso: 'MZ', region: 'southern-africa', langs: ['pt'], currency: 'MZN', traffic: 'left', ports: ['Maputo', 'Beira', 'Nacala'], transitDays: [28, 40], rules: [{ k: 'rhdPreferred' }], popular: ['vitz', 'hilux', 'hiace-van', 'land-cruiser-prado'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'angola', iso: 'AO', region: 'southern-africa', langs: ['pt'], currency: 'AOA', traffic: 'right', ports: ['Luanda', 'Lobito'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['hilux', 'land-cruiser-pick-up', 'rav4'], defaultStock: 'uae', research: 'pending' }),
  // ---------- West Africa ----------
  C({ slug: 'ghana', iso: 'GH', region: 'west-africa', langs: ['en'], currency: 'GHS', traffic: 'right', ports: ['Tema', 'Takoradi'], transitDays: [35, 50], rules: [{ k: 'lhdOnly' }, { k: 'agePenalty', years: 10 }], popular: ['rav4', 'hilux', 'yaris-cross'], defaultStock: 'uae', research: 'verified-basics' }),
  C({ slug: 'benin', iso: 'BJ', region: 'west-africa', langs: ['fr'], currency: 'XOF', traffic: 'right', ports: ['Cotonou'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['rav4', 'hilux', 'yaris-cross'], defaultStock: 'uae', research: 'pending' }),
  C({ slug: 'cote-divoire', iso: 'CI', region: 'west-africa', langs: ['fr'], currency: 'XOF', traffic: 'right', ports: ['Abidjan', 'San-Pédro'], transitDays: [35, 50], rules: [{ k: 'age', years: 5, basis: 'manufacture' }, { k: 'lhdPreferred' }], popular: ['rav4', 'yaris-cross', 'hilux'], defaultStock: 'uae', research: 'verified-basics' }),
  C({ slug: 'senegal', iso: 'SN', region: 'west-africa', langs: ['fr'], currency: 'XOF', traffic: 'right', ports: ['Dakar'], transitDays: [35, 50], rules: [{ k: 'age', years: 8, basis: 'manufacture' }, { k: 'lhdPreferred' }], popular: ['rav4', 'hilux', 'yaris-cross'], defaultStock: 'uae', research: 'verified-basics' }),
  C({ slug: 'sierra-leone', iso: 'SL', region: 'west-africa', langs: ['en'], currency: 'SLE', traffic: 'right', ports: ['Freetown'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['hilux', 'rav4', 'land-cruiser-pick-up'], defaultStock: 'uae', research: 'pending' }),
  C({ slug: 'togo', iso: 'TG', region: 'west-africa', langs: ['fr'], currency: 'XOF', traffic: 'right', ports: ['Lomé'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['rav4', 'hilux', 'yaris-cross'], defaultStock: 'uae', research: 'pending' }),
  // ---------- Central Africa ----------
  C({ slug: 'cameroon', iso: 'CM', region: 'central-africa', langs: ['en', 'fr'], currency: 'XAF', traffic: 'right', ports: ['Douala', 'Kribi'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['rav4', 'hilux', 'yaris-cross'], defaultStock: 'uae', research: 'pending' }),
  C({ slug: 'democratic-republic-of-the-congo', iso: 'CD', region: 'central-africa', langs: ['fr'], currency: 'CDF', traffic: 'right', ports: ['Matadi', 'Dar es Salaam (eastern DRC)'], transitDays: [35, 55], rules: [{ k: 'lhdPreferred' }], popular: ['hilux', 'land-cruiser-pick-up', 'rav4'], defaultStock: 'uae', research: 'pending' }),
  C({ slug: 'republic-of-the-congo', iso: 'CG', region: 'central-africa', langs: ['fr'], currency: 'XAF', traffic: 'right', ports: ['Pointe-Noire'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['hilux', 'rav4', 'yaris-cross'], defaultStock: 'uae', research: 'pending' }),
  C({ slug: 'gabon', iso: 'GA', region: 'central-africa', langs: ['fr'], currency: 'XAF', traffic: 'right', ports: ['Libreville (Owendo)', 'Port-Gentil'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['hilux', 'rav4', 'land-cruiser-pick-up'], defaultStock: 'uae', research: 'pending' }),
  // ---------- North Africa ----------
  C({ slug: 'tunisia', iso: 'TN', region: 'north-africa', langs: ['fr'], currency: 'TND', traffic: 'right', ports: ['Radès', 'Sousse'], transitDays: [30, 45], rules: [{ k: 'lhdPreferred' }], popular: ['yaris-cross', 'rav4'], defaultStock: 'uae', research: 'pending' }),
  // ---------- Caribbean ----------
  C({ slug: 'bahamas', iso: 'BS', region: 'caribbean', langs: ['en'], currency: 'BSD', traffic: 'left', ports: ['Nassau', 'Freeport'], transitDays: [35, 50], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'note', 'fit', 'voxy', 'harrier'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'jamaica', iso: 'JM', region: 'caribbean', langs: ['en'], currency: 'JMD', traffic: 'left', ports: ['Kingston'], transitDays: [35, 50], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'fit', 'voxy', 'harrier', 'note'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'guyana', iso: 'GY', region: 'caribbean', langs: ['en'], currency: 'GYD', traffic: 'left', ports: ['Georgetown'], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['premio', 'aqua', 'hilux', 'land-cruiser-prado'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'trinidad-and-tobago', iso: 'TT', region: 'caribbean', langs: ['en'], currency: 'TTD', traffic: 'left', ports: ['Port of Spain', 'Point Lisas'], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'note', 'vezel', 'fit'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'barbados', iso: 'BB', region: 'caribbean', langs: ['en'], currency: 'BBD', traffic: 'left', ports: ['Bridgetown'], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'fit', 'swift', 'vezel'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'antigua-and-barbuda', iso: 'AG', region: 'caribbean', langs: ['en'], currency: 'XCD', traffic: 'left', ports: ["St John's"], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'fit', 'vitz'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'grenada', iso: 'GD', region: 'caribbean', langs: ['en'], currency: 'XCD', traffic: 'left', ports: ["St George's"], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'vitz', 'note'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'saint-lucia', iso: 'LC', region: 'caribbean', langs: ['en'], currency: 'XCD', traffic: 'left', ports: ['Castries', 'Vieux Fort'], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'fit', 'swift'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'saint-vincent-and-the-grenadines', iso: 'VC', region: 'caribbean', langs: ['en'], currency: 'XCD', traffic: 'left', ports: ['Kingstown'], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'vitz', 'probox'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'suriname', iso: 'SR', region: 'caribbean', langs: ['nl'], currency: 'SRD', traffic: 'left', ports: ['Paramaribo'], transitDays: [40, 55], rules: [{ k: 'rhdPreferred' }], popular: ['aqua', 'premio', 'hilux', 'vezel'], defaultStock: 'japan', research: 'pending' }),
  C({ slug: 'dominican-republic', iso: 'DO', region: 'caribbean', langs: ['es'], currency: 'DOP', traffic: 'right', ports: ['Caucedo', 'Haina'], transitDays: [35, 50], rules: [{ k: 'age', years: 5, basis: 'manufacture' }, { k: 'lhdPreferred' }], popular: ['rav4', 'yaris-cross', 'hilux'], defaultStock: 'uae', research: 'verified-basics' }),
  C({ slug: 'saint-martin', iso: 'MF', region: 'caribbean', langs: ['fr'], currency: 'EUR', traffic: 'right', ports: ['Philipsburg', 'Marigot'], transitDays: [40, 55], rules: [{ k: 'lhdPreferred' }], popular: ['yaris-cross', 'rav4'], defaultStock: 'uae', research: 'pending' }),
  // ---------- Central & South America ----------
  C({ slug: 'belize', iso: 'BZ', region: 'central-america', langs: ['en'], currency: 'BZD', traffic: 'right', ports: ['Belize City'], transitDays: [35, 50], rules: [{ k: 'lhdPreferred' }], popular: ['hilux', 'rav4', 'land-cruiser-pick-up'], defaultStock: 'uae', research: 'pending' }),
  C({ slug: 'chile', iso: 'CL', region: 'south-america', langs: ['es'], currency: 'CLP', traffic: 'right', ports: ['Iquique', 'Punta Arenas'], transitDays: [35, 45], rules: [{ k: 'freeZoneOnly', zones: 'ZOFRI Iquique / Punta Arenas' }], popular: ['aqua', 'prius', 'hilux', 'land-cruiser-prado'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'paraguay', iso: 'PY', region: 'south-america', langs: ['es'], currency: 'PYG', traffic: 'right', ports: ['Iquique (Chile)', 'Montevideo (Uruguay)'], transitDays: [40, 55], rules: [{ k: 'landlocked', via: 'Iquique or Montevideo' }], popular: ['vitz', 'premio', 'aqua', 'hiace-van'], defaultStock: 'japan', research: 'pending' }),
  // ---------- North America ----------
  C({ slug: 'canada', iso: 'CA', region: 'north-america', langs: ['en', 'fr'], currency: 'CAD', traffic: 'right', ports: ['Vancouver', 'Halifax'], transitDays: [14, 30], rules: [{ k: 'canada15' }], popular: ['land-cruiser', 'hiace-van', 'jimny', 'alphard'], defaultStock: 'japan', research: 'verified-basics' }),
  // ---------- Europe ----------
  C({ slug: 'united-kingdom', iso: 'GB', region: 'europe', langs: ['en'], currency: 'GBP', traffic: 'left', ports: ['Southampton', 'Portsmouth', 'Bristol'], transitDays: [35, 50], rules: [{ k: 'ukIva' }, { k: 'rhdPreferred' }], popular: ['alphard', 'harrier-hybrid', 'land-cruiser-prado', 'jimny'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'ireland', iso: 'IE', region: 'europe', langs: ['en'], currency: 'EUR', traffic: 'left', ports: ['Dublin', 'Cork'], transitDays: [35, 50], rules: [{ k: 'irelandVrt' }, { k: 'rhdPreferred' }], popular: ['aqua', 'prius', 'alphard', 'harrier-hybrid'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'france', iso: 'FR', region: 'europe', langs: ['fr'], currency: 'EUR', traffic: 'right', ports: ['Le Havre', 'Marseille'], transitDays: [35, 50], rules: [{ k: 'euApproval', authority: 'ANTS / DREAL' }], popular: ['land-cruiser', 'jimny', 'alphard'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'germany', iso: 'DE', region: 'europe', langs: ['de'], currency: 'EUR', traffic: 'right', ports: ['Bremerhaven', 'Hamburg'], transitDays: [35, 50], rules: [{ k: 'euApproval', authority: 'TÜV / DEKRA (§21 StVZO)' }], popular: ['land-cruiser', 'jimny', 'alphard'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'netherlands', iso: 'NL', region: 'europe', langs: ['nl'], currency: 'EUR', traffic: 'right', ports: ['Rotterdam'], transitDays: [35, 50], rules: [{ k: 'euApproval', authority: 'RDW' }], popular: ['land-cruiser', 'jimny', 'alphard'], defaultStock: 'japan', research: 'verified-basics' }),
  C({ slug: 'poland', iso: 'PL', region: 'europe', langs: ['pl'], currency: 'PLN', traffic: 'right', ports: ['Gdańsk', 'Gdynia'], transitDays: [38, 52], rules: [{ k: 'euApproval', authority: 'Stacja Kontroli Pojazdów / urząd komunikacji' }], popular: ['land-cruiser', 'jimny', 'outlander-phev'], defaultStock: 'japan', research: 'verified-basics' })
];

export const targetBySlug = (s: string) => TARGET_COUNTRIES.find((c) => c.slug === s);
export const targetByIso = (iso: string) => TARGET_COUNTRIES.find((c) => c.iso === iso.toUpperCase());

/** Languages in which a target-country page (and its target+stock pages) is published. */
export function countryLangs(c: TargetCountry): Lang[] {
  const set = new Set<Lang>(['en', ...c.langs]);
  return (['en', 'fr', 'es', 'pt', 'sw', 'de', 'nl', 'pl'] as Lang[]).filter((l) => set.has(l));
}
