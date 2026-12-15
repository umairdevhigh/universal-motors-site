import { NOINDEX } from '@/lib/config';
import { abs } from '@/lib/seo';
export const dynamic = 'force-static';
export function GET() {
  // Crawling stays allowed while noindexed: a Disallow would stop bots from seeing the noindex.
  const body = NOINDEX
    ? `# Pre-launch: every page sends noindex. Sitemap is listed after launch.\nUser-agent: *\nAllow: /\nDisallow: /api/\n`
    : `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${abs('/sitemap.xml')}\n`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
