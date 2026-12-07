import { Check } from 'lucide-react';
import { THEMES } from '../../data/themes.js';
import type { EditorProps } from './welcome-form.js';
import styles from './editors.module.css';

/**
 * Theme picker. Each theme changes palette, type treatment and snowfall.
 * @param props - draft and updater
 * @returns the theme selector
 */
export function ThemeForm({ data, update }: EditorProps) {
  return (
    <div className={styles.stack}>
      <p className={styles.intro}>Pick a mood. The live preview updates instantly.</p>
      <ul className={styles.themes}>
        {THEMES.map((t) => {
          const on = data.theme === t.id;
          return (
            <li key={t.id}>
              <button type="button" className={`${styles.themeBtn} ${on ? styles.themeOn : ''}`} aria-pressed={on} onClick={() => update({ theme: t.id })}>
                <span className={styles.swatches} aria-hidden="true">
                  {t.swatches.map((c) => <i key={c} style={{ background: c }} />)}
                </span>
                <span>
                  <span className={styles.themeName}>{t.name}</span>
                  <span className={styles.themeDesc}>{t.description}</span>
                </span>
                {on ? <Check size={18} style={{ marginLeft: 'auto', flex: 'none' }} aria-label="Selected" /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
