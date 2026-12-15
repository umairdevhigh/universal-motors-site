// Landed-cost assumptions for the estimate on listing pages (Page Blueprint, p.14–15).
// IMPORTANT: everything here is an ESTIMATE INPUT, not a published price. Freight and clearing are
// placeholders for operations to replace; country tax rates come from the buyer-journey research in
// the Page Blueprint (11 Dec 2026) and are flagged `verified: false` until each rule has a source link
// and a "last verified" date. The calculator always shows this status to the buyer.
import type { Region } from './countries';
import type { Vehicle } from './vehicles';

export const NOW_YEAR = 2026;

/** Indicative sea freight per vehicle in USD by destination region (RoRo, placeholder). */
export const FREIGHT_USD: Record<Region, number> = {
  'east-africa': 1100, 'southern-africa': 1300, 'west-africa': 1450, 'central-africa': 1550, 'north-africa': 1150,
  caribbean: 1550, 'central-america': 1650, 'south-america': 1800, 'north-america': 1600, europe: 1350
};
export const INSURANCE_PCT = 1.5;
export const CLEARING_USD = 450; // clearing agent and port charges, placeholder
export const DELIVERY_USD = 300; // delivery to door, placeholder
export const MACHINERY_FREIGHT_FACTOR = 2.2;

export interface Rates { dutyPct: number | null; excisePct: number | null; vatPct: number | null; flatUsd?: number; extraPct?: number }
export interface DutyRule { verified: boolean; note: string; rates: (x: Vehicle, age: number) => Rates }

export const DUTIES: Record<string, DutyRule> = {
  tanzania: {
    verified: false,
    note: 'Journey research: 25% duty, excise by vehicle age (0% under 8 years, 18% at 8 to 10, 35% over 10 to 20, 40% over 20; engine size also affects excise), 2% RDL and 1% CPF, 18% VAT.',
    rates: (_x, age) => ({ dutyPct: 25, excisePct: age < 8 ? 0 : age <= 10 ? 18 : age <= 20 ? 35 : 40, vatPct: 18, extraPct: 3 })
  },
  zimbabwe: {
    verified: false,
    note: 'Journey research: 10-year limit from manufacture date, 60% duty on diesel double cabs, 15.5% VAT, pre-clearance. Duty for other vehicle types is not recorded.',
    rates: (x) => ({ dutyPct: x.body === 'pick-up' && x.fuel === 'diesel' ? 60 : null, excisePct: null, vatPct: 15.5 })
  },
  bahamas: {
    verified: false,
    note: 'Journey research: used hybrid 10% excise, used petrol 65% excise, plus 10% VAT, 1% processing fee and a US$250 levy.',
    rates: (x) => ({ dutyPct: 0, excisePct: x.fuel.startsWith('hybrid') ? 10 : x.fuel === 'petrol' ? 65 : null, vatPct: 10, extraPct: 1, flatUsd: 250 })
  },
  guyana: {
    verified: false,
    note: 'Journey research: excise follows an engine-size formula and an inspection certificate is needed for used vehicles shipped from 1 Feb 2025. Rates are not recorded yet.',
    rates: () => ({ dutyPct: null, excisePct: null, vatPct: null })
  }
};

export interface CostLine { key: string; usd: number }
export interface CostResult { lines: CostLine[]; total: number; known: boolean }

export function estimate(x: Vehicle, region: Region | string, rates: Rates, baseFreight?: number): CostResult {
  const fob = x.priceUsd ?? 0;
  const freight = Math.round((baseFreight ?? FREIGHT_USD[region as Region]) * (x.type === 'machinery' ? MACHINERY_FREIGHT_FACTOR : x.type === 'trucks' ? 1.6 : 1));
  const insurance = Math.round((fob + freight) * INSURANCE_PCT / 100);
  const cif = fob + freight + insurance;
  const duty = Math.round(cif * (rates.dutyPct ?? 0) / 100);
  const excise = Math.round(cif * (rates.excisePct ?? 0) / 100);
  const extra = Math.round(cif * (rates.extraPct ?? 0) / 100) + (rates.flatUsd ?? 0);
  const vat = Math.round((cif + duty + excise) * (rates.vatPct ?? 0) / 100) + extra;
  const lines: CostLine[] = [
    { key: 'fobLine', usd: fob }, { key: 'freight', usd: freight }, { key: 'insurance', usd: insurance }, { key: 'cif', usd: cif },
    { key: 'duty', usd: duty }, { key: 'excise', usd: excise }, { key: 'vat', usd: vat },
    { key: 'clearing', usd: CLEARING_USD }, { key: 'delivery', usd: DELIVERY_USD }
  ];
  const total = cif + duty + excise + vat + CLEARING_USD + DELIVERY_USD;
  return { lines, total, known: rates.dutyPct != null && rates.excisePct != null && rates.vatPct != null };
}
