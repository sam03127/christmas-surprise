import { TextArea } from '../components/field.js';
import type { EditorProps } from './welcome-form.js';
import styles from './editors.module.css';

/**
 * Editor for the personal Christmas letter.
 * @param props - draft and updater
 * @returns the letter form
 */
export function LetterForm({ data, update }: EditorProps) {
  return (
    <div className={styles.stack}>
      <p className={styles.intro}>This is the heart of it. Write the way you speak. Your name, <strong>{data.creatorName || 'signed here'}</strong>, is added at the end automatically.</p>
      <TextArea label="Your letter" value={data.letter} onChange={(v) => update({ letter: v })} rows={14} maxLength={6000} hint="Leave a blank line between paragraphs." />
    </div>
  );
}
