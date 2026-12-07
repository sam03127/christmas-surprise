import type { ThemeId } from '../types/surprise.js';

/** Description of a Christmas theme: palette, typography treatment and atmosphere. */
export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  /** CSS custom properties applied to the experience root. */
  vars: Record<string, string>;
  /** Snowfall atmosphere for this theme. */
  snow: { count: number; speed: number; color: string };
  /** Swatches shown in the theme selector. */
  swatches: [string, string, string];
}

const display = "'Cormorant Garamond', Georgia, serif";
const editorial = "'Playfair Display', Georgia, serif";

/** All available themes. Each one changes palette, typography treatment and atmosphere — not just colour. */
export const THEMES: ThemeDefinition[] = [
  {
    id: 'evergreen',
    name: 'Magical Evergreen',
    description: 'Deep pine forest, antique gold and a slow, soft snowfall.',
    vars: {
      '--t-bg': '#10271F',
      '--t-bg-2': '#1C392E',
      '--t-accent': '#B18A4A',
      '--t-soft': '#D5B77D',
      '--t-ink': '#F3EBDD',
      '--t-muted': 'rgba(243,235,221,0.68)',
      '--t-red': '#7B252B',
      '--t-glow': 'rgba(213,183,125,0.22)',
      '--t-display': display,
      '--t-display-weight': '500',
      '--t-display-style': 'italic',
      '--t-display-spacing': '0',
      '--t-display-transform': 'none',
    },
    snow: { count: 90, speed: 1, color: '243,235,221' },
    swatches: ['#10271F', '#B18A4A', '#F3EBDD'],
  },
  {
    id: 'velvet',
    name: 'Velvet Christmas',
    description: 'Burgundy velvet, candlelit gold and a quiet, intimate warmth.',
    vars: {
      '--t-bg': '#2A0F13',
      '--t-bg-2': '#451A20',
      '--t-accent': '#C49A5A',
      '--t-soft': '#E2C28E',
      '--t-ink': '#F6EADB',
      '--t-muted': 'rgba(246,234,219,0.7)',
      '--t-red': '#9A2F38',
      '--t-glow': 'rgba(226,194,142,0.2)',
      '--t-display': display,
      '--t-display-weight': '600',
      '--t-display-style': 'italic',
      '--t-display-spacing': '0.005em',
      '--t-display-transform': 'none',
    },
    snow: { count: 55, speed: 0.7, color: '246,234,219' },
    swatches: ['#2A0F13', '#C49A5A', '#9A2F38'],
  },
  {
    id: 'golden',
    name: 'Golden Noel',
    description: 'Midnight and champagne gold, formal capitals and drifting embers.',
    vars: {
      '--t-bg': '#17140E',
      '--t-bg-2': '#2B2414',
      '--t-accent': '#D5B77D',
      '--t-soft': '#F0D9A0',
      '--t-ink': '#FBF3E2',
      '--t-muted': 'rgba(251,243,226,0.7)',
      '--t-red': '#7B252B',
      '--t-glow': 'rgba(240,217,160,0.28)',
      '--t-display': editorial,
      '--t-display-weight': '500',
      '--t-display-style': 'normal',
      '--t-display-spacing': '0.08em',
      '--t-display-transform': 'uppercase',
    },
    snow: { count: 70, speed: 0.55, color: '240,217,160' },
    swatches: ['#17140E', '#D5B77D', '#FBF3E2'],
  },
  {
    id: 'snowfall',
    name: 'Snowfall Dreams',
    description: 'A blue winter night, silver light and heavy, dreamy snow.',
    vars: {
      '--t-bg': '#14212A',
      '--t-bg-2': '#22363F',
      '--t-accent': '#A9BCC8',
      '--t-soft': '#D6E2EA',
      '--t-ink': '#F3F7F8',
      '--t-muted': 'rgba(243,247,248,0.7)',
      '--t-red': '#8A3038',
      '--t-glow': 'rgba(214,226,234,0.2)',
      '--t-display': display,
      '--t-display-weight': '400',
      '--t-display-style': 'normal',
      '--t-display-spacing': '0.02em',
      '--t-display-transform': 'none',
    },
    snow: { count: 170, speed: 1.35, color: '236,244,250' },
    swatches: ['#14212A', '#A9BCC8', '#F3F7F8'],
  },
  {
    id: 'classic',
    name: 'Classic Christmas',
    description: 'Holly green and cranberry red with a traditional editorial feel.',
    vars: {
      '--t-bg': '#17301F',
      '--t-bg-2': '#254630',
      '--t-accent': '#C2564F',
      '--t-soft': '#E8C98A',
      '--t-ink': '#F7EFE0',
      '--t-muted': 'rgba(247,239,224,0.72)',
      '--t-red': '#A63A3A',
      '--t-glow': 'rgba(232,201,138,0.2)',
      '--t-display': editorial,
      '--t-display-weight': '700',
      '--t-display-style': 'italic',
      '--t-display-spacing': '0',
      '--t-display-transform': 'none',
    },
    snow: { count: 100, speed: 1.1, color: '255,250,240' },
    swatches: ['#17301F', '#A63A3A', '#F7EFE0'],
  },
];

/**
 * Looks up a theme by id.
 * @param id - theme identifier
 * @returns the matching theme, falling back to Magical Evergreen
 */
export function getTheme(id: ThemeId): ThemeDefinition {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
