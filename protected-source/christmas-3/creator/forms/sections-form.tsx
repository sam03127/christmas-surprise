import type { SectionToggles } from '../../types/surprise.js';
import type { EditorProps } from './welcome-form.js';
import styles from './editors.module.css';

const ROWS: Array<{ key: keyof SectionToggles; title: string; text: string }> = [
  { key: 'newspaper', title: 'The Christmas Times', text: 'A personalised newspaper front page.' },
  { key: 'memories', title: 'Memory Wonderland', text: 'Photographs hung as ornaments on the tree.' },
  { key: 'gifts', title: 'Mystery Gift Room', text: 'Wrapped gifts that open one by one.' },
  { key: 'letter', title: 'The Christmas Letter', text: 'A sealed envelope and your heartfelt letter.' },
];

/**
 * Switches individual scenes on or off. The entrance and finale are always included.
 * @param props - draft and updater
 * @returns the section manager
 */
export function SectionsForm({ data, update }: EditorProps) {
  return (
    <div className={styles.stack}>
      <p className={styles.intro}>Keep it short or tell the whole story. The entrance and the finale are always included.</p>
      {ROWS.map((r) => (
        <label key={r.key} className={styles.toggle}>
          <span>
            <strong>{r.title}</strong>
            <span>{r.text}</span>
          </span>
          <input type="checkbox" className={styles.switch} role="switch" checked={data.sections[r.key]} onChange={(e) => update({ sections: { ...data.sections, [r.key]: e.target.checked } })} />
        </label>
      ))}
    </div>
  );
}
