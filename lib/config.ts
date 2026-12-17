// Global site configuration. Report decisions 01 & 02: one domain, English at the root,
// seven language folders. Hostname standardised on https://www.universalmotorsltd.com/.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.universalmotorsltd.com').replace(/\/$/, '');
export const CANONICAL_HOST = new URL(SITE_URL).host; // www.universalmotorsltd.com

export const LANGS = ['en', 'fr', 'es', 'pt', 'sw', 'de', 'nl', 'pl'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';
export const PREFIXED_LANGS = LANGS.filter((l) => l !== 'en');

export const LANG_META: Record<Lang, { native: string; english: string; priority: 1 | 2; ogLocale: string }> = {
  en: { native: 'English', english: 'English', priority: 1, ogLocale: 'en_GB' },
  fr: { native: 'Français', english: 'French', priority: 1, ogLocale: 'fr_FR' },
  es: { native: 'Español', english: 'Spanish', priority: 1, ogLocale: 'es_ES' },
  pt: { native: 'Português', english: 'Portuguese', priority: 1, ogLocale: 'pt_PT' },
  sw: { native: 'Kiswahili', english: 'Swahili', priority: 1, ogLocale: 'sw_KE' },
  de: { native: 'Deutsch', english: 'German', priority: 2, ogLocale: 'de_DE' },
  nl: { native: 'Nederlands', english: 'Dutch', priority: 2, ogLocale: 'nl_NL' },
  pl: { native: 'Polski', english: 'Polish', priority: 2, ogLocale: 'pl_PL' }
};

export function isLang(x: string | undefined): x is Lang {
  return !!x && (LANGS as readonly string[]).includes(x);
}

// Real company data taken from the current website (universalmotorsltd.com, Nov 2026).
export const COMPANY = {
  name: 'Universal Motors LTD',
  shortName: 'Universal Motors',
  legalUrl: 'https://www.universalmotorsltd.com/',
  totalStockLabel: '24,836',
  email: { sales: 'csd@universalmotorsltd.com', info: 'info@universalmotorsltd.com' },
  phones: [
    { label: 'Germany', display: '+49 471 9731 9003', tel: '+4947197319003', whatsapp: true },
    { label: 'Japan', display: '+81 50 5050 8991', tel: '+815050508991', whatsapp: false },
    { label: 'Japan', display: '+81 50 5050 8550', tel: '+815050508550', whatsapp: false },
    { label: 'UAE', display: '+971 52 796 7035', tel: '+971527967035', whatsapp: false }
  ],
  whatsapp: '4947197319003',
  hours: { weekdays: '09:00–18:00', saturday: '09:00–13:00' },
  offices: [
    {
      id: 'dubai',
      city: 'Dubai',
      iso: 'AE',
      role: 'Headquarters',
      address: 'Premises 8253, Dubai Digital Park, Building A2, Dubai Silicon Oasis, Dubai, UAE',
      timeZone: 'Asia/Dubai'
    },
    {
      id: 'tokyo',
      city: 'Tokyo',
      iso: 'JP',
      role: 'Japan office',
      address: '4-9-11 Yotsugi, Katsushika-ku, Tokyo 142-0054, Japan',
      timeZone: 'Asia/Tokyo'
    },
    {
      id: 'nonthaburi',
      city: 'Nonthaburi',
      iso: 'TH',
      role: 'Thailand office',
      address: '1 Soi Krungtepnon 7 Yak 9, Bang Khen, Mueang Nonthaburi, Nonthaburi 11000, Thailand',
      timeZone: 'Asia/Bangkok'
    }
  ],
  shipping: { roroPerMonth: '2–3', containerPerMonth: '4–5', auctionCarsPerWeek: '150,000' }
};

// Currency selector (report p.6): default USD, manual only, never from IP or language.
// Rates are indicative display conversions; quotes are issued in USD.
export const CURRENCIES = {
  USD: { rate: 1, symbol: '$', digits: 0 },
  EUR: { rate: 0.92, symbol: '€', digits: 0 },
  GBP: { rate: 0.79, symbol: '£', digits: 0 },
  JPY: { rate: 152, symbol: '¥', digits: 0 },
  CAD: { rate: 1.38, symbol: 'CA$', digits: 0 },
  KES: { rate: 129, symbol: 'KSh', digits: 0 },
  TZS: { rate: 2650, symbol: 'TSh', digits: 0 },
  UGX: { rate: 3700, symbol: 'USh', digits: 0 },
  GHS: { rate: 15.5, symbol: 'GH₵', digits: 0 },
  ZMW: { rate: 26.5, symbol: 'ZK', digits: 0 },
  MWK: { rate: 1735, symbol: 'MK', digits: 0 },
  AOA: { rate: 915, symbol: 'Kz', digits: 0 },
  MZN: { rate: 63.9, symbol: 'MT', digits: 0 },
  CLP: { rate: 940, symbol: 'CLP$', digits: 0 },
  PYG: { rate: 7900, symbol: '₲', digits: 0 },
  PLN: { rate: 3.95, symbol: 'zł', digits: 0 }
} as const;
export type CurrencyCode = keyof typeof CURRENCIES;
export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[];

export const COOKIE = { stock: 'um_stk', dest: 'um_dest', currency: 'um_cur' } as const;

export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || '';
/** Site-wide noindex (pre-launch). ON unless NEXT_PUBLIC_NOINDEX=0. Applies meta robots,
 *  X-Robots-Tag on every response, and drops the Sitemap line from robots.txt. */
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX !== '0';
export const ROBOTS_HEADER = 'noindex, nofollow';
export const SHOW_PREVIEW_BANNER = process.env.NEXT_PUBLIC_PREVIEW_BANNER !== '0';
