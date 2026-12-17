// Dusk port skyline used until the client's own hero photo is dropped in at public/hero.jpg.
export function HeroScene() {
  return (
    <svg className="hero__scene" viewBox="0 0 1440 520" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#25254e" /><stop offset=".65" stopColor="#1d3a63" /><stop offset="1" stopColor="#c8793a" /></linearGradient>
        <linearGradient id="hs-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#25254e" stopOpacity=".95" /><stop offset=".55" stopColor="#25254e" stopOpacity=".5" /><stop offset="1" stopColor="#25254e" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1440" height="520" fill="url(#hs-sky)" />
      <g fill="#2a2a56">
        <rect x="760" y="330" width="120" height="110" /><rect x="900" y="300" width="90" height="140" /><rect x="1010" y="350" width="150" height="90" /><rect x="1180" y="320" width="110" height="120" />
        <path d="M980 440V190h10v250zM1000 440V210h10v230z" /><path d="M960 190h90l-8 18h-74z" />
        <path d="M1260 440V150h8v290zM1330 440V170h8v270z" /><path d="M1240 150h120v10h-120z" />
      </g>
      <g>
        <rect x="780" y="372" width="60" height="30" fill="#e8913a" /><rect x="842" y="372" width="60" height="30" fill="#2f7fb8" /><rect x="1030" y="392" width="70" height="30" fill="#c9482f" /><rect x="1102" y="392" width="60" height="30" fill="#e8d6a8" /><rect x="1190" y="372" width="70" height="30" fill="#2f7fb8" />
      </g>
      <rect y="440" width="1440" height="80" fill="#1d1d3f" />
      <rect y="440" width="1440" height="3" fill="#f9b518" opacity=".5" />
      <rect width="1440" height="520" fill="url(#hs-fade)" />
    </svg>
  );
}
