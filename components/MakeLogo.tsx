'use client';

/** Brand mark only. Deliberately no text/initial fallback layered over the SVG. */
export function MakeLogo({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="mk__logo">
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </span>
  );
}
