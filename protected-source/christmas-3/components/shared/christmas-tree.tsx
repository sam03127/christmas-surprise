import type { ReactNode } from 'react';
import styles from './christmas-tree.module.css';

/** Props for {@link ChristmasTree}. */
export interface ChristmasTreeProps {
  /** Whether the lights are lit and the star glows. */
  lit?: boolean;
  /** Extra content positioned over the tree (e.g. clickable ornaments). Use percentage coordinates. */
  children?: ReactNode;
  /** Accessible description; omit for purely decorative use. */
  label?: string;
}

/** Positions (as % of the tree box) of the twinkling lights. */
const LIGHTS: Array<[number, number, number]> = [
  [50, 20, 0], [43, 30, 1], [58, 31, 2], [36, 42, 3], [50, 41, 4], [64, 43, 5],
  [29, 55, 6], [43, 54, 7], [57, 56, 8], [71, 56, 9], [22, 69, 10], [36, 68, 11],
  [50, 70, 12], [64, 69, 13], [78, 70, 14], [17, 82, 15], [32, 82, 16], [67, 82, 17], [83, 82, 18],
];

/**
 * An illustrated evergreen Christmas tree with a gold garland, glowing star and twinkling lights.
 * Fully vector, so it stays crisp from phone to desktop.
 * @param props - lit state, label and optional overlay children
 * @returns the tree figure
 */
export function ChristmasTree({ lit = true, children, label }: ChristmasTreeProps) {
  return (
    <figure className={`${styles.tree} ${lit ? styles.lit : ''}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 300 380" className={styles.svg} focusable="false">
        <defs>
          <linearGradient id="tr-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1f4a38" />
            <stop offset="1" stopColor="#0f2b20" />
          </linearGradient>
          <linearGradient id="tr-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#245640" />
            <stop offset="1" stopColor="#12321f" />
          </linearGradient>
          <linearGradient id="tr-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8f6c33" />
            <stop offset="0.5" stopColor="#e2c58a" />
            <stop offset="1" stopColor="#8f6c33" />
          </linearGradient>
          <radialGradient id="tr-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#f0d9a0" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f0d9a0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="150" cy="364" rx="92" ry="9" fill="rgba(0,0,0,0.35)" />
        <rect x="132" y="318" width="36" height="42" rx="3" fill="#4a3220" />
        <rect x="132" y="318" width="12" height="42" rx="3" fill="#3a2718" />
        <path d="M150 82 L66 190 H112 L40 270 H98 L22 330 H278 L202 270 H260 L188 190 H234 Z" fill="url(#tr-a)" />
        <path d="M150 82 L112 190 L66 190 L98 270 L40 270 L22 330 H150 Z" fill="rgba(0,0,0,0.18)" />
        <path d="M150 52 L84 140 H124 L62 214 H114 L50 288 H250 L186 214 H238 L176 140 H216 Z" fill="url(#tr-b)" transform="translate(0 8)" />
        <path d="M150 40 L102 104 H134 L90 160 H210 L166 104 H198 Z" fill="url(#tr-a)" transform="translate(0 6)" />
        <path d="M60 140 Q150 168 240 140" stroke="url(#tr-gold)" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.9" />
        <path d="M44 214 Q150 248 256 214" stroke="url(#tr-gold)" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.9" />
        <path d="M28 290 Q150 328 272 290" stroke="url(#tr-gold)" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.9" />
        <circle cx="150" cy="50" r="46" fill="url(#tr-halo)" className={styles.halo} />
        <path d="M150 26 L156 42 L173 42 L159 52 L164 69 L150 59 L136 69 L141 52 L127 42 L144 42 Z" fill="url(#tr-gold)" className={styles.star} />
      </svg>
      {LIGHTS.map(([x, y, i]) => (
        <span
          key={i}
          className={styles.light}
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 7) * 0.45}s`, background: i % 3 === 0 ? '#f6dca2' : i % 3 === 1 ? '#e7a98d' : '#fff1cf' }}
        />
      ))}
      {children}
    </figure>
  );
}
