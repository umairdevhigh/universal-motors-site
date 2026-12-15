import { isLang, LANGS } from '@/lib/config';
import { pagesFor, type Kind } from '@/lib/pages';
import { abs, hreflangMap } from '@/lib/seo';

export const dynamic = 'force-static';
export const dynamicParams = false;
const FILES: Kind[] = ['landing', 'stock', 'vehicles'];

export function generateStaticParams() {
  return LANGS.flatMap((lang) => FILES.map((f) => ({ lang, file: `${f}.xml` })));
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export async function GET(_: Request, ctx: { params: Promise<{ lang: string; file: string }> }) {
  const { lang, file } = await ctx.params;
  const kind = file.replace(/\.xml$/, '') as Kind;
  if (!isLang(lang) || !FILES.includes(kind)) return new Response('Not found', { status: 404 });
  const urls = pagesFor(lang, kind).map((p) => {
    const alts = Object.entries(hreflangMap(p.r)).map(([hl, href]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${esc(href)}"/>`).join('\n');
    const lastmod = p.r.kind === 'product' ? `\n    <lastmod>${p.r.vehicle.addedAt}</lastmod>` : '';
    return `  <url>\n    <loc>${esc(abs(p.path))}</loc>${lastmod}\n${alts}\n  </url>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
