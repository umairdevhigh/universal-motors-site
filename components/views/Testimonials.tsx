import { type Lang } from '@/lib/config';
import { breadcrumbs } from '@/lib/labels';
import { type Resolved } from '@/lib/route';
import { SOURCE_URL, TESTI_I18N, VIDEO_TESTIMONIALS, WRITTEN_TESTIMONIALS } from '@/data/testimonials';
import { getMessages } from '@/lib/i18n';
import { VideoWall } from '../Testimonials';
import { Breadcrumbs } from '../ui';

export function TestimonialsView({ lang, r }: { lang: Lang; r: Extract<Resolved, { kind: 'static' }> }) {
  const t = getMessages(lang);
  const x = TESTI_I18N[lang];
  const c = (t.pages as any).testimonials as { title: string; description: string };
  return (
    <>
      <Breadcrumbs lang={lang} crumbs={breadcrumbs(lang, r)} />
      <article className="wrap prose prose--wide">
        <h1>{c.title}</h1>
        <p className="lead">{c.description}</p>
        <h2>{x.written}</h2>
        <div className="qgrid">
          {WRITTEN_TESTIMONIALS.map((q) => (
            <blockquote key={q.name} className="quote"><p>“{q.text}”</p><footer>— {q.name}</footer></blockquote>
          ))}
        </div>
        <h2>{x.videos} <small>({VIDEO_TESTIMONIALS.length})</small></h2>
        <VideoWall items={VIDEO_TESTIMONIALS} all={x.all} play={x.play} />
        <p className="muted"><a href={SOURCE_URL} target="_blank" rel="noopener">{x.source} ↗</a></p>
      </article>
    </>
  );
}
