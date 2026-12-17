import { NextResponse } from 'next/server';
import { targetBySlug } from '@/data/countries';
import { byStockId } from '@/data/vehicles';
import { saveEnquiry } from '@/lib/adminStore';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 }); }
  const s = (k: string, max = 500) => (typeof b[k] === 'string' ? (b[k] as string).trim().slice(0, max) : '');
  if (s('company_website')) return NextResponse.json({ ok: true }); // honeypot

  const lead = {
    name: s('name', 120), email: s('email', 160), phone: s('phone', 40), country: s('country', 60), port: s('port', 80),
    vehicle: s('vehicle', 20), message: s('message', 3000), lang: s('lang', 5), source: s('source', 300),
    receivedAt: new Date().toISOString()
  };
  const errors: string[] = [];
  if (lead.name.length < 2) errors.push('name');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) errors.push('email');
  if (!lead.country || !targetBySlug(lead.country) && lead.country !== 'other') errors.push('country');
  if (errors.length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const knownVehicle = lead.vehicle ? byStockId.get(lead.vehicle.toLowerCase())?.stockId || null : null;
  const payload = { ...lead, knownVehicle };

  try {
    await saveEnquiry(payload);
  } catch (error) {
    console.error('[enquiry] lead persistence failed:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ ok: false, error: 'storage_unavailable' }, { status: 503 });
  }

  // Optional CRM / email relay. The lead is already safely stored if this delivery fails.
  const hook = process.env.ENQUIRY_WEBHOOK_URL;
  if (hook) {
    const response = await fetch(hook, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => null);
    if (!response?.ok) console.error('[enquiry] optional webhook delivery failed');
  }

  return NextResponse.json({ ok: true });
}
