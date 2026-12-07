import { motion } from 'framer-motion';
import styles from './gift-box.module.css';

/** Props for {@link GiftBox}. */
export interface GiftBoxProps {
  /** 0-based position, used to vary the wrapping colour. */
  index: number;
  title: string;
  opened: boolean;
  onOpen: () => void;
}

const WRAPS = [
  { box: '#7b252b', boxDark: '#561a1f', ribbon: '#d5b77d' },
  { box: '#1f4a38', boxDark: '#143225', ribbon: '#d5b77d' },
  { box: '#e9dfc9', boxDark: '#cdbf9f', ribbon: '#7b252b' },
  { box: '#2c3e5a', boxDark: '#1d2a40', ribbon: '#e2c58a' },
  { box: '#5a3a5a', boxDark: '#3d263d', ribbon: '#e2c58a' },
];

/**
 * A wrapped gift with ribbon and bow. Hovering lifts and wiggles the box; opening lifts the lid.
 * @param props - index, title, opened state and open handler
 * @returns a touch-friendly gift button
 */
export function GiftBox({ index, title, opened, onOpen }: GiftBoxProps) {
  const w = WRAPS[index % WRAPS.length];
  return (
    <motion.button
      type="button"
      className={`${styles.gift} ${opened ? styles.opened : ''}`}
      onClick={onOpen}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.97 }}
      aria-label={`${opened ? 'Re-open' : 'Open'} gift: ${title}`}
    >
      <span className={styles.glow} aria-hidden="true" />
      <svg viewBox="0 0 160 170" className={styles.svg} aria-hidden="true" focusable="false">
        <ellipse cx="80" cy="160" rx="62" ry="7" fill="rgba(0,0,0,0.35)" />
        <g className={styles.base}>
          <rect x="22" y="78" width="116" height="78" rx="4" fill={w.box} />
          <rect x="22" y="78" width="40" height="78" rx="4" fill={w.boxDark} opacity="0.45" />
          <rect x="70" y="78" width="20" height="78" fill={w.ribbon} />
          <rect x="70" y="78" width="7" height="78" fill="#fff" opacity="0.18" />
        </g>
        <g className={styles.lid}>
          <rect x="14" y="56" width="132" height="28" rx="4" fill={w.box} />
          <rect x="14" y="56" width="132" height="10" rx="4" fill="#fff" opacity="0.1" />
          <rect x="70" y="56" width="20" height="28" fill={w.ribbon} />
          <path d="M80 56 C60 20 28 28 44 50 C52 60 70 58 80 56Z" fill={w.ribbon} />
          <path d="M80 56 C100 20 132 28 116 50 C108 60 90 58 80 56Z" fill={w.ribbon} />
          <path d="M80 56 C62 34 46 38 52 48" stroke="#000" strokeOpacity="0.15" fill="none" strokeWidth="2" />
          <path d="M80 56 C98 34 114 38 108 48" stroke="#000" strokeOpacity="0.15" fill="none" strokeWidth="2" />
          <circle cx="80" cy="56" r="7" fill={w.ribbon} />
          <circle cx="78" cy="54" r="2.5" fill="#fff" opacity="0.35" />
        </g>
      </svg>
      <span className={styles.label}>{title}</span>
    </motion.button>
  );
}
