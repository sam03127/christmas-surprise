import styles from './memory-image.module.css';

/** Props for {@link MemoryImage}. */
export interface MemoryImageProps {
  /** Uploaded photograph. When missing, an illustrated scene is drawn instead. */
  url?: string;
  /** Picks the palette of the illustrated fallback. */
  tone?: number;
  /** Descriptive alt text. */
  alt: string;
}

const PALETTES: Array<{ sky: [string, string]; orb: string; far: string; near: string; orbX: number; orbY: number }> = [
  { sky: ['#14212a', '#2c4452'], orb: '#eef3f5', far: '#243b46', near: '#101c24', orbX: 70, orbY: 26 },
  { sky: ['#f1d9a6', '#e9b98a'], orb: '#fff2cf', far: '#b9a064', near: '#7d8a4d', orbX: 28, orbY: 30 },
  { sky: ['#3a1f1a', '#7a4527'], orb: '#ffd89a', far: '#5b3322', near: '#2b1810', orbX: 50, orbY: 40 },
  { sky: ['#e29a78', '#5b3a5a'], orb: '#ffe3b0', far: '#7a4a5c', near: '#2a1f33', orbX: 62, orbY: 52 },
  { sky: ['#10271f', '#1c392e'], orb: '#f0d9a0', far: '#1a3a2d', near: '#0b1c15', orbX: 20, orbY: 24 },
];

/**
 * Renders a memory photograph. Uses the uploaded image when present and a calm illustrated
 * scene otherwise, so sample content never looks empty.
 * @param props - url, tone and alt text
 * @returns an image filling its container
 */
export function MemoryImage({ url, tone = 0, alt }: MemoryImageProps) {
  if (url) {
    return <img className={styles.img} src={url} alt={alt} loading="lazy" decoding="async" />;
  }
  const p = PALETTES[Math.abs(tone) % PALETTES.length];
  const id = `sky-${Math.abs(tone) % PALETTES.length}`;
  return (
    <svg className={styles.img} viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="1" stopColor={p.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#${id})`} />
      <circle cx={p.orbX * 4} cy={p.orbY * 4} r="34" fill={p.orb} opacity="0.95" />
      <circle cx={p.orbX * 4} cy={p.orbY * 4} r="70" fill={p.orb} opacity="0.12" />
      <path d="M0 270 Q90 220 200 262 T400 240 V400 H0Z" fill={p.far} />
      <path d="M0 320 Q120 280 230 316 T400 300 V400 H0Z" fill={p.near} />
      {[60, 110, 300, 350].map((x, i) => (
        <path key={x} d={`M${x} ${322 - (i % 2) * 8} l-16 40 h32z M${x} ${300 - (i % 2) * 8} l-12 32 h24z`} fill={p.near} opacity="0.95" />
      ))}
      {tone % 5 === 0 || tone % 5 === 4
        ? Array.from({ length: 26 }, (_, i) => (
            <circle key={i} cx={(i * 53) % 400} cy={(i * 97) % 300} r={1 + (i % 3) * 0.7} fill="#fff" opacity="0.55" />
          ))
        : null}
    </svg>
  );
}
