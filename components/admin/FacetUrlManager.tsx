'use client';

import { useEffect, useMemo, useState } from 'react';

type Row = { path: string; vehicles: number; defaultDirective: 'index' | 'noindex'; directive: 'index' | 'noindex'; overridden: boolean };
type Payload = { ok: boolean; rows?: Row[]; error?: string };
const fmt = (n: number) => new Intl.NumberFormat('en-US').format(n);

export default function FacetUrlManager() {
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [newPath, setNewPath] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/seo-facets/', { cache: 'no-store' });
      const data = await res.json() as Payload;
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not load facet URLs.');
      setRows(data.rows || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load facet URLs.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function update(path: string, directive: string) {
    setBusy(path);
    setError('');
    try {
      const res = await fetch('/api/admin/seo-facets/', {
        method: 'PATCH', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path, directive })
      });
      const data = await res.json() as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not update this URL.');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Update failed.'); }
    finally { setBusy(''); }
  }

  const filtered = useMemo(() => rows.filter((row) => {
    const matches = row.path.toLowerCase().includes(search.toLowerCase());
    return matches && (filter === 'all' || (filter === 'overridden' ? row.overridden : row.directive === filter));
  }), [rows, search, filter]);
  const indexed = rows.filter((r) => r.directive === 'index').length;
  const noindexed = rows.length - indexed;
  const add = async () => {
    if (!newPath.trim()) return;
    await update(newPath.trim(), 'noindex');
    setNewPath('');
  };

  return <section className="adm__facet-manager">
    <div className="adm__facet-head">
      <div><h2>Facet URL management</h2><p>Review generated listing combinations and override their meta robots directive.</p></div>
      <button className="btn btn--ghost btn--sm" type="button" onClick={() => void load()} disabled={loading}>Refresh</button>
    </div>
    <div className="adm__facet-stats">
      <div><b>{fmt(rows.length)}</b><span>Facet URLs detected</span></div>
      <div><b>{fmt(indexed)}</b><span>Index, follow</span></div>
      <div><b>{fmt(noindexed)}</b><span>Noindex, follow</span></div>
      <div><b>{fmt(rows.filter((r) => r.overridden).length)}</b><span>Manual overrides</span></div>
    </div>
    <div className="adm__facet-add">
      <input aria-label="Facet URL path" value={newPath} onChange={(e) => setNewPath(e.target.value)} placeholder="/japan-stock/used/cars/toyota/suv/automatic/" />
      <button className="btn btn--primary btn--sm" type="button" onClick={() => void add()} disabled={!newPath.trim() || !!busy}>Add as noindex</button>
    </div>
    <p className="adm__note">Add a valid facet listing path to register a combination that is not in the generated census. It is saved as noindex by default; you can change it to index after reviewing stock and search intent.</p>
    <div className="adm__facet-tools">
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search URL or facet combination…" aria-label="Search facet URLs" />
      <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter facet URLs">
        <option value="all">All directives</option><option value="index">Index</option><option value="noindex">Noindex</option><option value="overridden">Manual overrides</option>
      </select>
    </div>
    {error && <p className="adm__facet-error" role="alert">{error}</p>}
    {loading ? <p className="adm__note">Loading facet URL inventory…</p> : <div className="adm__facet-table-wrap">
      <table className="adm__table"><thead><tr><th>Facet URL</th><th>Vehicles</th><th>Current robots</th><th>Source</th><th>Manage</th></tr></thead>
        <tbody>{filtered.map((row) => <tr key={row.path}>
          <td><a href={row.path} target="_blank" rel="noreferrer"><code>{row.path}</code></a></td>
          <td>{fmt(row.vehicles)}</td>
          <td><span className={'adm__facet-pill ' + row.directive}>{row.directive === 'index' ? 'index, follow' : 'noindex, follow'}</span></td>
          <td>{row.overridden ? 'Manual override' : 'SEO rules'}</td>
          <td><select className="adm__facet-select" value={row.overridden ? row.directive : 'default'} disabled={busy === row.path} onChange={(e) => void update(row.path, e.target.value)} aria-label={'Robots directive for ' + row.path}>
            <option value="default">Use SEO rules ({row.defaultDirective})</option><option value="index">Force index</option><option value="noindex">Force noindex</option>
          </select></td>
        </tr>)}</tbody>
      </table>
      {!filtered.length && <p className="adm__note">No matching facet URLs.</p>}
    </div>}
    <p className="adm__note">Manual rules are exact-path overrides. “Use SEO rules” removes the override and restores the automatic indexability logic. Site-wide pre-launch noindex still takes precedence over every URL-level setting.</p>
  </section>;
}
