import { createHash } from 'node:crypto';

export type FacetDirective = 'index' | 'noindex';
export type FacetPolicy = { path: string; directive: FacetDirective; updatedAt: string };
type PolicyFile = { policies: Record<string, FacetPolicy> };

const API = 'https://vercel.com/api/blob';
const PATH = 'admin/seo-facets/policies.json';

function credentials() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error('Facet policy storage is not configured.');
  const storeId = token.split('_')[3];
  if (!storeId) throw new Error('Unable to resolve the connected Blob store.');
  return { token, storeId };
}

function blobUrl(storeId: string) {
  return 'https://' + storeId + '.private.blob.vercel-storage.com/' + PATH.split('/').map(encodeURIComponent).join('/');
}

async function apiRequest(path: string, init: RequestInit = {}) {
  const { token, storeId } = credentials();
  const headers = new Headers(init.headers);
  headers.set('authorization', 'Bearer ' + token);
  headers.set('x-vercel-blob-store-id', storeId);
  headers.set('x-api-version', '13');
  headers.set('x-api-blob-request-id', storeId + ':' + Date.now() + ':' + crypto.randomUUID());
  headers.set('x-api-blob-request-attempt', '0');
  const response = await fetch(API + path, { ...init, headers, cache: 'no-store' });
  if (!response.ok) throw new Error('Facet policy storage failed (' + response.status + ').');
  return response;
}

async function readFile(): Promise<PolicyFile> {
  const { token, storeId } = credentials();
  const response = await fetch(blobUrl(storeId), { headers: { authorization: 'Bearer ' + token }, cache: 'no-store' });
  if (response.status === 404) return { policies: {} };
  if (!response.ok) throw new Error('Could not read facet policies (' + response.status + ').');
  return await response.json() as PolicyFile;
}

async function writeFile(file: PolicyFile) {
  await apiRequest('/?pathname=' + encodeURIComponent(PATH), {
    method: 'PUT',
    headers: {
      'x-vercel-blob-access': 'private',
      'x-content-type': 'application/json',
      'x-add-random-suffix': '0',
      'x-allow-overwrite': '1'
    },
    body: JSON.stringify(file)
  });
}

const normalize = (path: string) => {
  const clean = path.trim().split('?')[0].split('#')[0];
  return '/' + clean.split('/').filter(Boolean).join('/') + '/';
};

let cached: { at: number; file: PolicyFile } | null = null;
async function readCached() {
  if (cached && Date.now() - cached.at < 15_000) return cached.file;
  const file = await readFile();
  cached = { at: Date.now(), file };
  return file;
}

export async function getFacetDirective(path: string): Promise<FacetDirective | null> {
  try {
    const file = await readCached();
    return file.policies[normalize(path)]?.directive || null;
  } catch {
    return null;
  }
}

export async function listFacetPolicies(): Promise<FacetPolicy[]> {
  const file = await readCached();
  return Object.values(file.policies).sort((a, b) => a.path.localeCompare(b.path));
}

export async function saveFacetPolicy(path: string, directive: FacetDirective | null) {
  const normalized = normalize(path);
  const file = await readFile();
  if (directive) {
    file.policies[normalized] = { path: normalized, directive, updatedAt: new Date().toISOString() };
  } else {
    delete file.policies[normalized];
  }
  await writeFile(file);
  cached = { at: Date.now(), file };
  return file.policies[normalized] || null;
}
