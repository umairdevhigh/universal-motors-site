// One-hop 301s from the old WordPress/ASP URLs (report p.13) and 410 for the retired search (p.14).
import {
  LEGACY_BODY_ID, LEGACY_COLOR_ID, LEGACY_COUNTRY_CODE, LEGACY_COUNTRY_ID, LEGACY_DRIVETRAIN_ID, LEGACY_FUEL_ID,
  LEGACY_MAKE_ID, LEGACY_MODEL_ID, LEGACY_STATIC, LEGACY_STEERING_ID, LEGACY_TRANSMISSION_ID
} from '@/data/legacy';
import { ENGINE_STOPS, MILEAGE_STOPS, stockBySlug } from '@/data/taxonomy';
import { byLegacyId, VEHICLES } from '@/data/vehicles';
import { listingPath, productPath, type Scope } from './route';

export type LegacyResult = { status: 301; to: string } | { status: 410 } | null;

const TYPE_WORDS = new Set(['cars', 'trucks', 'machinery']);

// Snap a legacy min/max pair onto the set range stops (open point p.13: MaxEngineSize=1600 → 1500 band).
function snap(stops: readonly number[], min?: string | null, max?: string | null): [number, number] | undefined {
  if (min == null && max == null) return undefined;
  const lo = Math.max(...stops.filter((s) => s <= Number(min ?? 0)));
  let hi = stops.find((s) => s >= Number(max ?? stops[stops.length - 1])) ?? stops[stops.length - 1];
  const exact = stops.filter((s) => s <= Number(max ?? hi) && s > lo);
  if (exact.length) hi = exact[exact.length - 1];
  return lo < hi ? [lo, hi] : undefined;
}

export function legacyRedirect(url: URL): LegacyResult {
  const path = url.pathname.replace(/\/+$/, '');
  const q = url.searchParams;
  const lower = path.toLowerCase();

  // Retired WordPress search on the root: /?s=...
  if ((path === '' || path === '/') && (q.has('s') || q.has('searchFromBox') || q.has('searchTerm'))) return { status: 410 };

  // Static pages
  const staticKey = `${lower}${q.get('page') ? `?page=${q.get('page')!.toLowerCase()}` : ''}`;
  if (LEGACY_STATIC[staticKey]) return { status: 301, to: LEGACY_STATIC[staticKey] };
  if (LEGACY_STATIC[lower]) return { status: 301, to: LEGACY_STATIC[lower] };

  if (!lower.startsWith('/global/results/')) return null;
  const parts = path.split('/').filter(Boolean).slice(2); // after global/results

  // Old search URLs → 410 Gone (do not redirect, p.14)
  if (parts[0]?.toLowerCase() === 'search' && !(q.has('makeID') || q.has('modelID'))) return { status: 410 };
  if (q.has('searchTerm') || q.get('searchFromBox') === 'true') return { status: 410 };

  // Vehicle: /global/results/Toyota-AQUA-2022/cars/57112
  if (parts.length === 3 && TYPE_WORDS.has(parts[1].toLowerCase()) && /^\d+$/.test(parts[2])) {
    const x = byLegacyId.get(Number(parts[2]));
    return x ? { status: 301, to: productPath('en', x) } : { status: 410 };
  }

  const typeWord = (parts[1] || 'cars').toLowerCase();
  const type = (TYPE_WORDS.has(typeWord) ? typeWord : 'cars') as Scope['type'];

  // Stock country: /global/results/JP/cars?countryID=84
  const countryId = q.get('countryID');
  let stockSlug = (countryId && LEGACY_COUNTRY_ID[countryId]) || LEGACY_COUNTRY_CODE[(parts[0] || '').toUpperCase()];

  const scope: Scope = { stock: 'japan', condition: 'used', type, filters: {} };
  const make = q.get('makeID');
  if (make && LEGACY_MAKE_ID[make]) scope.brand = LEGACY_MAKE_ID[make];
  else if (!stockSlug && parts[0] && VEHICLES.some((x) => x.brand === parts[0].toLowerCase())) scope.brand = parts[0].toLowerCase();
  const body = q.get('bodyTypeID');
  if (body && LEGACY_BODY_ID[body]) scope.body = LEGACY_BODY_ID[body] as Scope['body'];

  const steering = q.get('steeringID') ?? q.get('steeringId');
  if (steering && LEGACY_STEERING_ID[steering]) scope.filters.steering = LEGACY_STEERING_ID[steering];
  else if (/^(left|right)-hand$/.test(parts[0]?.toLowerCase() || '')) scope.filters.steering = parts[0].toLowerCase();
  const tr = q.get('TransmissionId');
  if (tr && LEGACY_TRANSMISSION_ID[tr]) scope.filters.transmission = LEGACY_TRANSMISSION_ID[tr];
  const dr = q.get('DrivetrainId');
  if (dr && LEGACY_DRIVETRAIN_ID[dr]) scope.filters.drivetrain = LEGACY_DRIVETRAIN_ID[dr];
  const fu = q.get('FuelId');
  if (fu && LEGACY_FUEL_ID[fu]) scope.filters.fuel = LEGACY_FUEL_ID[fu];
  const co = q.get('ColorId');
  if (co && LEGACY_COLOR_ID[co]) scope.filters.colour = LEGACY_COLOR_ID[co];
  const mo = q.get('modelID');
  if (mo && LEGACY_MODEL_ID[mo]) scope.filters.model = LEGACY_MODEL_ID[mo];
  const fy = q.get('fromYear'), ty = q.get('toYear');
  if (fy || ty) scope.filters.year = [Number(fy || 1990), Number(ty || 2026)];
  const eng = snap(ENGINE_STOPS, q.get('MinEngineSize'), q.get('MaxEngineSize'));
  if (eng) scope.filters.engine = eng;
  const mil = snap(MILEAGE_STOPS, q.get('MinMileage'), q.get('MaxMileage'));
  if (mil) scope.filters.mileage = mil;

  // Model pages need brand + body type
  if (scope.filters.model) {
    const s = VEHICLES.find((x) => x.model === scope.filters.model);
    if (s) { scope.brand = scope.brand || s.brand; scope.body = scope.body || s.body; }
  }
  if (stockSlug) scope.stock = stockBySlug(stockSlug)!.code;
  return { status: 301, to: listingPath('en', scope) };
}
