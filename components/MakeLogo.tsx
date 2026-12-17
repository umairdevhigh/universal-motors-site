'use client';

export function MakeLogo({ src, alt, fallback }: { src: string; alt: string; fallback: string }) {
  return (
    <>
      <span className="mk__logo" data-fallback={fallback}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      </span>
    </>
  );
}
