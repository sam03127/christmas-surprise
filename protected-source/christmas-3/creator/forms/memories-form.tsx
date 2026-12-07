import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { TextArea, TextField } from '../components/field.js';
import { PhotoPicker } from '../components/photo-picker.js';
import { uid } from '../../utils/id.js';
import type { Memory } from '../../types/surprise.js';
import type { EditorProps } from './welcome-form.js';
import styles from './editors.module.css';

const MAX_MEMORIES = 10;

/**
 * Editor for the memory ornaments: upload, caption, describe, reorder and remove.
 * @param props - draft and updater
 * @returns the memories form
 */
export function MemoriesForm({ data, update }: EditorProps) {
  const list = data.memories;
  const patch = (id: string, change: Partial<Memory>) => update({ memories: list.map((m) => (m.id === id ? { ...m, ...change } : m)) });
  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    update({ memories: next });
  };

  return (
    <div className={styles.stack}>
      <p className={styles.intro}>Each memory becomes an ornament on the tree. Add a photograph, a caption and the story behind it. JPEG, PNG or WebP up to 10 MB; photos are optimised for you.</p>
      {list.length === 0 ? <p className={styles.empty}>No memories yet. Add your first one below.</p> : null}
      {list.map((m, i) => (
        <div key={m.id} className={styles.item}>
          <div className={styles.itemHead}>
            <span className={styles.itemTitle}>Memory {i + 1}</span>
            <div className={styles.tools}>
              <button type="button" className={styles.iconBtn} onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move memory ${i + 1} up`}><ArrowUp size={16} /></button>
              <button type="button" className={styles.iconBtn} onClick={() => move(i, i + 1)} disabled={i === list.length - 1} aria-label={`Move memory ${i + 1} down`}><ArrowDown size={16} /></button>
              <button type="button" className={styles.iconBtn} onClick={() => update({ memories: list.filter((x) => x.id !== m.id) })} aria-label={`Remove memory ${i + 1}`}><Trash2 size={16} /></button>
            </div>
          </div>
          <PhotoPicker url={m.url} tone={m.tone} alt={m.caption || `Memory ${i + 1}`} onChange={(url) => patch(m.id, { url })} compact />
          <TextField label="Caption" value={m.caption} onChange={(v) => patch(m.id, { caption: v })} maxLength={80} />
          <TextArea label="The story behind it" value={m.description} onChange={(v) => patch(m.id, { description: v })} rows={3} maxLength={500} />
        </div>
      ))}
      {list.length < MAX_MEMORIES ? (
        <Button className={styles.addBtn} variant="ghost" icon={<Plus size={16} />} onClick={() => update({ memories: [...list, { id: uid(), caption: '', description: '', tone: list.length }] })}>
          Add a memory
        </Button>
      ) : (
        <p className={styles.intro}>You have reached the maximum of {MAX_MEMORIES} memories.</p>
      )}
    </div>
  );
}
