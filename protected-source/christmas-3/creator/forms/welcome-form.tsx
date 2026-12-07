import { TextArea, TextField } from '../components/field.js';
import type { SurpriseData } from '../../types/surprise.js';
import styles from './editors.module.css';

/** Props shared by every Creator Studio editor. */
export interface EditorProps {
  data: SurpriseData;
  update: (patch: Partial<SurpriseData>) => void;
}

/**
 * Editor for the names, relationship and opening greeting.
 * @param props - draft and updater
 * @returns the welcome form
 */
export function WelcomeForm({ data, update }: EditorProps) {
  return (
    <div className={styles.stack}>
      <p className={styles.intro}>Start with who this is from, who it is for, and the first words they will see.</p>
      <div className={styles.twoCol}>
        <TextField label="Your name" value={data.creatorName} onChange={(v) => update({ creatorName: v })} maxLength={60} placeholder="Daniel" autoComplete="given-name" />
        <TextField label="Their name" value={data.recipientName} onChange={(v) => update({ recipientName: v })} maxLength={60} placeholder="Amelia" />
      </div>
      <TextField label="Relationship (optional)" value={data.relationship} onChange={(v) => update({ relationship: v })} maxLength={40} placeholder="Partner, friend, mum…" />
      <TextArea label="Christmas greeting" value={data.greeting} onChange={(v) => update({ greeting: v })} maxLength={400} rows={3} hint="Shown right after the tree lights up." />
      <TextArea label="Closing message" value={data.closing} onChange={(v) => update({ closing: v })} maxLength={400} rows={3} hint="Shown beneath “Merry Christmas” in the finale." />
    </div>
  );
}
