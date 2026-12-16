'use client';
import { useMemo, useState } from 'react';
import type { VideoTestimonial } from '@/data/testimonials';

export function VideoCard({ v, play }: { v: VideoTestimonial; play: string }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="vt">
      <div className="vt__frame">
        {on ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} title={`${v.name} – ${v.country}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
        ) : (
          <button type="button" className="vt__play" onClick={() => setOn(true)} aria-label={`${play}: ${v.name}, ${v.country}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://img.youtube.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" width={320} height={180} />
            <span className="vt__btn" aria-hidden="true">▶</span>
          </button>
        )}
      </div>
      <figcaption><b>{v.name}</b><span>{v.country}</span></figcaption>
    </figure>
  );
}

export function VideoWall({ items, all, play }: { items: VideoTestimonial[]; all: string; play: string }) {
  const countries = useMemo(() => [...new Set(items.map((i) => i.country))].sort(), [items]);
  const [c, setC] = useState('');
  const shown = c ? items.filter((i) => i.country === c) : items;
  return (
    <>
      <div className="vt__filters" role="group">
        <button type="button" className={!c ? 'on' : ''} onClick={() => setC('')}>{all} ({items.length})</button>
        {countries.map((x) => <button type="button" key={x} className={c === x ? 'on' : ''} onClick={() => setC(x)}>{x} ({items.filter((i) => i.country === x).length})</button>)}
      </div>
      <div className="vt__grid">{shown.map((v, i) => <VideoCard key={v.id + i} v={v} play={play} />)}</div>
    </>
  );
}
