import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE, verifyToken } from '@/lib/adminAuth';
import { seoStats } from '@/lib/seoStats';
import { listVehicles, listingIndexable, resolvePath, type Resolved } from '@/lib/route';
import { listFacetPolicies, saveFacetPolicy, type FacetDirective } from '@/lib/facetPolicyStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function isAdmin() {
  const jar = await cookies();
  return !!(await verifyToken(jar.get(ADMIN_COOKIE)?.value));
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const s = seoStats();
    const policies = await listFacetPolicies();
    const rows = [...s.census.indexed, ...s.census.gated, ...s.census.noindex]
      .map((row) => {
        const r = resolvePath(row.path);
        const policy = policies.find((p) => p.path === row.path);
        return {
          path: row.path,
          vehicles: row.count,
          defaultDirective: r.kind === 'listing' && listingIndexable(r, row.count) ? 'index' : 'noindex',
          directive: policy?.directive || (r.kind === 'listing' && listingIndexable(r, row.count) ? 'index' : 'noindex'),
          overridden: !!policy
        };
      });
    for (const policy of policies) {
      if (!rows.some((row) => row.path === policy.path)) {
        const r = resolvePath(policy.path);
        if (r.kind === 'listing') rows.push({
          path: policy.path,
          vehicles: listVehicles(r.scope, r.target).length,
          defaultDirective: listingIndexable(r, listVehicles(r.scope, r.target).length) ? 'index' : 'noindex',
          directive: policy.directive,
          overridden: true
        });
      }
    }
    return NextResponse.json({ ok: true, rows, total: rows.length, policies: policies.length }, { headers: { 'cache-control': 'no-store' } });
  } catch (error) {
    console.error('[admin] facet rules unavailable:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ ok: false, error: 'storage_unavailable' }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  let body: { path?: unknown; directive?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 }); }
  if (typeof body.path !== 'string' || body.path.length > 1000 || !['index', 'noindex', 'default'].includes(String(body.directive))) {
    return NextResponse.json({ ok: false, error: 'invalid_update' }, { status: 422 });
  }
  const path = '/' + body.path.trim().split(/[?#]/)[0].split('/').filter(Boolean).join('/') + '/';
  const resolved = resolvePath(path);
  if (resolved.kind !== 'listing') return NextResponse.json({ ok: false, error: 'not_a_valid_facet_listing_url' }, { status: 422 });
  const count = listVehicles(resolved.scope, resolved.target).length;
  if (!count) return NextResponse.json({ ok: false, error: 'empty_facet_combination' }, { status: 422 });
  try {
    const directive = body.directive === 'default' ? null : body.directive as FacetDirective;
    await saveFacetPolicy(path, directive);
    return NextResponse.json({ ok: true, path, directive: directive || (listingIndexable(resolved, count) ? 'index' : 'noindex') }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ ok: false, error: 'storage_unavailable' }, { status: 503 });
  }
}
