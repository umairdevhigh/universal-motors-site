import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE, verifyToken } from '@/lib/adminAuth';
import { LEAD_STATUSES, readEnquiries, updateEnquiryStatus, type LeadStatus } from '@/lib/adminStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function isAdmin() {
  const jar = await cookies();
  return !!(await verifyToken(jar.get(ADMIN_COOKIE)?.value));
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const leads = await readEnquiries();
    return NextResponse.json({ ok: true, leads }, { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('[admin] could not load leads:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ ok: false, error: 'storage_unavailable' }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  let body: { pathname?: unknown; status?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 }); }
  if (typeof body.pathname !== 'string' || typeof body.status !== 'string' || !LEAD_STATUSES.includes(body.status as LeadStatus)) {
    return NextResponse.json({ ok: false, error: 'invalid_update' }, { status: 422 });
  }
  try {
    const lead = await updateEnquiryStatus(body.pathname, body.status as LeadStatus);
    return NextResponse.json({ ok: true, lead }, { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'update_failed';
    return NextResponse.json({ ok: false, error: message }, { status: message === 'Lead not found.' ? 404 : 400 });
  }
}
