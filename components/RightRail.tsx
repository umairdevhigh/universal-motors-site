import type { Lang } from '@/lib/config';
import { COMPANY } from '@/lib/config';
import { countryName } from '@/lib/i18n';
import { getExtra } from '@/lib/extra';
import { REGION_LABEL } from '@/lib/regions';
import { staticPath, targetPath } from '@/lib/route';
import { TARGET_COUNTRIES } from '@/data/countries';
import { TESTI_I18N, VIDEO_TESTIMONIALS } from '@/data/testimonials';
import { Flag } from './Flag';
import { VideoCard } from './Testimonials';

/** Right sidebar: customer spotlight (real video testimonial), contact card, import-guide accordion by region. */
export function RightRail({ lang }: { lang: Lang }) {
  const e = getExtra(lang);
  const x = TESTI_I18N[lang];
  const spot = VIDEO_TESTIMONIALS.find((v) => v.id === 'M_kwmdm6Teo')!;
  const regions = [...new Set(TARGET_COUNTRIES.map((c) => c.region))];
  return (
    <aside className="rail rail--right" aria-label={x.nav}>
      <section className="rail__box">
        <h2>{x.nav}</h2>
        <VideoCard v={spot} play={x.play} />
        <p><a href={staticPath(lang, 'testimonials')}>{x.viewAll} →</a></p>
      </section>
      <section className="rail__box rail__cta">
        <h2>{e.guides.team}</h2>
        <p>{COMPANY.phones[0].display}</p>
        <a className="btn btn--primary" href={staticPath(lang, 'contact-us')}>{e.nav2.contact}</a>
      </section>
      <section className="rail__box">
        <h2>{e.guides.title}</h2>
        {regions.map((rg) => (
          <details key={rg} className="rail__acc">
            <summary>{REGION_LABEL[rg][lang]}</summary>
            <ul className="linklist">
              {TARGET_COUNTRIES.filter((c) => c.region === rg).sort((a, b) => countryName(lang, a.iso).localeCompare(countryName(lang, b.iso), lang)).map((c) => (
                <li key={c.slug}><a href={targetPath(lang, c)}><Flag iso={c.iso} />{countryName(lang, c.iso)}</a></li>
              ))}
            </ul>
          </details>
        ))}
      </section>
    </aside>
  );
}
