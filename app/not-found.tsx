import { headers } from 'next/headers';
import { isLang, type Lang } from '@/lib/config';
import { getMessages } from '@/lib/i18n';
import { homePath, listingPath, staticPath } from '@/lib/route';
import { Shell } from '@/components/ui';

export const metadata = { title: 'Page not found | Universal Motors', robots: { index: false, follow: true } };

export default async function NotFound() {
  const h = await headers();
  const raw = h.get('x-um-lang') || 'en';
  const lang: Lang = isLang(raw) ? raw : 'en';
  const t = getMessages(lang);
  return (
    <Shell lang={lang} r={{ kind: 'home', lang }} stock={h.get('x-um-stock') || 'japan'}>
      <section className="wrap prose nf">
        <p className="nf__code">404</p>
        <h1>{t.notFound.title}</h1>
        <p>{t.notFound.body}</p>
        <ul className="pills">
          <li><a href={homePath(lang)}>Universal Motors</a></li>
          <li><a href={listingPath(lang, { stock: 'japan', condition: 'used', type: 'cars', filters: {} })}>{t.nav.japaneseCars}</a></li>
          <li><a href={homePath(lang) + '#destinations'}>{t.nav.destinations}</a></li>
          <li><a href={staticPath(lang, 'contact-us')}>{t.nav.contact}</a></li>
        </ul>
      </section>
    </Shell>
  );
}
