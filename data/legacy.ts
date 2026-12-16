// Old-ID lookups for one-hop 301s from the legacy /global/results/... URLs (report p.13).
// Fill the remaining IDs from the CMS export before launch (open point on p.13).

export const LEGACY_COUNTRY_ID: Record<string, string> = {
  '84': 'japan-stock',
  '36': 'china-stock'
};
export const LEGACY_COUNTRY_CODE: Record<string, string> = {
  JP: 'japan-stock',
  CN: 'china-stock',
  AE: 'uae-stock',
  TH: 'thailand-stock',
  SG: 'singapore-stock',
  KR: 'south-korea-stock',
  DE: 'germany-stock',
  UK: 'uk-stock',
  GB: 'uk-stock',
  US: 'usa-stock'
};
// makeID → brand slug. 1 and 8 are confirmed by the report; add the rest from the CMS.
export const LEGACY_MAKE_ID: Record<string, string> = { '1': 'toyota', '8': 'isuzu' };
export const LEGACY_BODY_ID: Record<string, string> = { '3': 'hatchback' };
export const LEGACY_STEERING_ID: Record<string, string> = { '1': 'right-hand', '2': 'left-hand' };
export const LEGACY_TRANSMISSION_ID: Record<string, string> = { '1': 'automatic', '2': 'manual' };
export const LEGACY_DRIVETRAIN_ID: Record<string, string> = { '1': '2wd', '2': '4wd' };
export const LEGACY_FUEL_ID: Record<string, string> = { '6': 'hybrid-petrol' };
export const LEGACY_COLOR_ID: Record<string, string> = { '3': 'blue' };
export const LEGACY_MODEL_ID: Record<string, string> = { '56': 'aqua' };

// Static pages
export const LEGACY_STATIC: Record<string, string> = {
  '/global/testimonial': '/testimonials/',
  '/global/testimonials': '/testimonials/',
  '/global/about-universal-motors': '/about-universal-motors/',
  '/global/about-universal-motors?page=company profile': '/about-universal-motors/company-profile/',
  '/global/about-universal-motors?page=company-profile': '/about-universal-motors/company-profile/'
};

// Defaults used when an old URL carries no brand/body type (open point p.13 — confirm with the team).
export const LEGACY_STEERING_DEFAULT_PATH = '/japan-stock/used/cars/';
