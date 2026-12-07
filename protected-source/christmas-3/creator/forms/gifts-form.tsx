import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { TextArea, TextField } from '../components/field.js';
import { PhotoPicker } from '../components/photo-picker.js';
import { uid } from '../../utils/id.js';
import type { Gift } from '../../types/surprise.js';
import type { EditorProps } from './welcome-form.js';
import styles from './editors.module.css';

const MAX_GIFTS = 6;

/**
 * Editor for the mystery gift boxes: title, message, optional photo and memory.
 * @param props - draft and updater
 * @returns the gifts form
 */
export function GiftsForm({ data, update }: EditorProps) {
  const list = data.gifts;
  const patch = (id: string, change: Partial<Gift>) => update({ gifts: list.map((g) => (g.id === id ? { ...g, ...change } : g)) });

  return (
    <div className={styles.stack}>
      <p className={styles.intro}>Wrap at least three gifts. Each one opens into a personal note, with an optional photograph and memory.</p>
      {list.map((g, i) => (
        <div key={g.id} className={styles.item}>
          <div className={styles.itemHead}>
            <span className={styles.itemTitle}>Gift {i + 1}</span>
            <button type="button" className={styles.iconBtn} onClick={() => update({ gifts: list.filter((x) => x.id !== g.id) })} aria-label={`Remove gift ${i + 1}`}><Trash2 size={16} /></button>
          </div>
          <TextField label="Gift title" value={g.title} onChange={(v) => patch(g.id, { title: v })} maxLength={50} />
          <TextArea label="Message inside" value={g.message} onChange={(v) => patch(g.id, { message: v })} rows={3} maxLength={400} />
          <TextField label="A memory (optional)" value={g.memory ?? ''} onChange={(v) => patch(g.id, { memory: v || undefined })} maxLength={200} />
          <PhotoPicker url={g.imageUrl} alt={g.title || `Gift ${i + 1}`} onChange={(imageUrl) => patch(g.id, { imageUrl })} compact />
        </div>
      ))}
      {list.length < MAX_GIFTS ? (
        <Button className={styles.addBtn} variant="ghost" icon={<Plus size={16} />} onClick={() => update({ gifts: [...list, { id: uid(), title: '', message: '' }] })}>
          Add a gift
        </Button>
      ) : null}
    </div>
  );
}
