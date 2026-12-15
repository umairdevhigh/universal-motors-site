import type { Metadata } from 'next';
import { LANGS, LANG_META, NOINDEX, SITE_URL, type Lang } from './config';
import { pathInLang, publishedLangs, type Resolved } from './route';

export const abs = (p: string) => `${SITE_URL}${p}`;

/** Every page: self-referencing canonical in its own language, reciprocal hreflang cluster of the
 *  published languages only, x-default → English (report pp.16–18). */
export function hreflangMap(r: Resolved): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of LANGS) {
    const p = pathInLang(r, l);
    if (p) out[l] = abs(p);
  }
  const en = pathInLang(r, 'en');
  if (en) out['x-default'] = abs(en);
  return out;
}

export function buildMetadata(opts: { r: Resolved; lang: Lang; path: string; title: string; description: string; index: boolean; image?: string }): Metadata {
  const { r, lang, path, title, description } = opts;
  const index = opts.index && !NOINDEX; // global pre-launch noindex wins
  const alternates = hreflangMap(r);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: abs(path), languages: alternates },
    robots: index ? { index: true, follow: true, 'max-image-preview': 'large' } : { index: false, follow: !NOINDEX },
    openGraph: {
      type: 'website',
      siteName: 'Universal Motors',
      url: abs(path),
      title,
      description,
      locale: LANG_META[lang].ogLocale,
      alternateLocale: publishedLangs(r).filter((l) => l !== lang).map((l) => LANG_META[l].ogLocale)
    },
    twitter: { card: 'summary_large_image', title, description }
  };
}

export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
