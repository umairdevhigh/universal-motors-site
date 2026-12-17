// SVG flag tile (real image, so it renders on every OS, unlike emoji flags). Decorative: the country name is always next to it.
export function Flag({ iso, size = 'sm' }: { iso: string; size?: 'sm' | 'lg' }) {
  const w = size === 'lg' ? 40 : 24;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/flags/${iso.toLowerCase()}.svg`} alt="" width={w} height={Math.round((w * 3) / 4)} className={`flag flag--${size}`} loading="lazy" decoding="async" />;
}
