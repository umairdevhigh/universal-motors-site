import { LANGS } from '@/lib/config';
import { abs } from '@/lib/seo';

export const dynamic = 'force-static';
const FILES = ['landing', 'stock', 'vehicles'];

export function GET() {
  const now = new Date().toISOString();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${LANGS.flatMap((l) => FILES.map((f) => `  <sitemap><loc>${abs(`/sitemaps/${l}/${f}.xml`)}</loc><lastmod>${now}</lastmod></sitemap>`)).join('\n')}
</sitemapindex>`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
