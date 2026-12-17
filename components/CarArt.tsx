// Lightweight vector illustrations per body type, tinted with the vehicle colour.
// Replace with real photos from the stock feed (keep descriptive, translated alt text).
const COLOURS: Record<string, string> = {
  white: '#f4f6f8', black: '#1d232b', silver: '#c3c9cf', gray: '#7d868f', blue: '#2f6db5', red: '#c8352e', green: '#3f7d4e',
  yellow: '#e9b62b', pearl: '#ece7dc', brown: '#7a5537', beige: '#d8c7a6'
};

const BODY: Record<string, string> = {
  sedan: 'M30 92 L52 66 Q60 58 74 58 L150 58 Q164 58 174 68 L196 90 L250 96 Q266 99 268 112 L268 124 L22 124 L22 104 Q22 94 30 92 Z',
  hatchback: 'M30 94 L58 62 Q64 56 76 56 L168 56 Q182 56 188 68 L206 96 L246 100 Q262 103 262 116 L262 124 L24 124 L24 104 Q24 96 30 94 Z',
  suv: 'M24 90 L44 54 Q50 46 62 46 L196 46 Q210 46 216 58 L232 88 L254 94 Q268 98 268 112 L268 126 L20 126 L20 100 Q20 92 24 90 Z',
  'station-wagon': 'M26 92 L54 60 Q60 54 72 54 L222 54 Q232 54 236 64 L244 94 Q266 98 268 112 L268 124 L22 124 L22 104 Q22 94 26 92 Z',
  'mini-van': 'M26 96 L46 50 Q52 40 66 40 L226 40 Q244 40 250 56 L262 96 Q270 100 270 112 L270 126 L20 126 L20 106 Q20 98 26 96 Z',
  van: 'M24 98 L36 48 Q40 38 54 38 L238 38 Q256 38 260 54 L268 98 L268 126 L20 126 L20 106 Q20 100 24 98 Z',
  'pick-up': 'M22 94 L42 60 Q48 52 60 52 L140 52 Q150 52 154 62 L162 84 L266 84 L268 126 L18 126 L18 102 Q18 96 22 94 Z',
  coupe: 'M28 96 L70 66 Q82 58 100 58 L160 58 Q176 58 188 70 L206 92 L252 98 Q268 101 268 114 L268 124 L22 124 L22 106 Q22 98 28 96 Z',
  truck: 'M18 128 L18 64 Q18 52 30 52 L78 52 Q90 52 94 64 L100 82 L100 128 Z M104 40 L272 40 L272 128 L104 128 Z',
  excavator: 'M40 128 L40 96 L120 96 L120 70 L176 70 L176 96 L196 96 L196 128 Z M150 70 L210 22 L250 40 L250 92 L238 92 L238 50 L214 44 L170 78 Z'
};

export function CarArt({ body, colour, label }: { body: string; colour?: string; label: string }) {
  const fill = COLOURS[colour || 'white'] || '#d0d5da';
  const dark = colour === 'black' || colour === 'blue' || colour === 'red' || colour === 'green' || colour === 'brown' || colour === 'gray';
  const isMachine = body === 'excavator';
  return (
    <svg viewBox="0 0 290 160" role="img" aria-label={label} className="carart">
      <defs>
        <linearGradient id={`g-${body}-${colour}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={fill} />
          <stop offset="1" stopColor={fill} stopOpacity={dark ? 0.82 : 0.9} />
        </linearGradient>
      </defs>
      <ellipse cx="145" cy="140" rx="128" ry="7" fill="#25254e" opacity=".12" />
      <path d={BODY[body] || BODY.sedan} fill={`url(#g-${body}-${colour})`} stroke="#25254e" strokeOpacity=".35" strokeWidth="2" />
      {!isMachine && body !== 'truck' && <path d={windows(body)} fill="#25254e" opacity=".55" />}
      {isMachine ? (
        <rect x="34" y="124" width="170" height="16" rx="8" fill="#2a3440" />
      ) : (
        <>
          <circle cx={body === 'truck' ? 60 : 78} cy="126" r="16" fill="#1d232b" /><circle cx={body === 'truck' ? 60 : 78} cy="126" r="7" fill="#c3c9cf" />
          <circle cx={body === 'truck' ? 232 : 218} cy="126" r="16" fill="#1d232b" /><circle cx={body === 'truck' ? 232 : 218} cy="126" r="7" fill="#c3c9cf" />
        </>
      )}
    </svg>
  );
}

function windows(body: string) {
  switch (body) {
    case 'suv': return 'M56 86 L70 56 L130 56 L130 86 Z M138 56 L198 56 Q206 56 210 64 L222 86 L138 86 Z';
    case 'mini-van': case 'van': return 'M50 88 L62 50 L130 50 L130 88 Z M138 50 L232 50 Q242 50 246 60 L254 88 L138 88 Z';
    case 'pick-up': return 'M52 82 L66 60 L134 60 Q142 60 146 68 L152 82 Z';
    case 'station-wagon': return 'M60 88 L76 62 L140 62 L140 88 Z M148 62 L222 62 L228 88 L148 88 Z';
    default: return 'M64 88 L82 64 L130 64 L130 88 Z M138 64 L164 64 Q172 64 178 72 L190 88 L138 88 Z';
  }
}
