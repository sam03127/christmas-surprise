import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { TextArea, TextField } from '../components/field.js';
import { uid } from '../../utils/id.js';
import type { Article } from '../../types/surprise.js';
import type { EditorProps } from './welcome-form.js';
import styles from './editors.module.css';

/**
 * Editor for the Christmas Times: masthead, lead story and extra articles.
 * @param props - draft and updater
 * @returns the newspaper form
 */
export function NewspaperForm({ data, update }: EditorProps) {
  const n = data.newspaper;
  const set = (patch: Partial<typeof n>) => update({ newspaper: { ...n, ...patch } });
  const setArticle = (id: string, patch: Partial<Article>) => set({ articles: n.articles.map((a) => (a.id === id ? { ...a, ...patch } : a)) });

  return (
    <div className={styles.stack}>
      <p className={styles.intro}>Write the front page. Be playful in the headlines and sincere in the stories.</p>
      <div className={styles.twoCol}>
        <TextField label="Newspaper title" value={n.masthead} onChange={(v) => set({ masthead: v })} maxLength={40} />
        <TextField label="Date line" value={n.date} onChange={(v) => set({ date: v })} maxLength={40} />
      </div>
      <TextField label="Main headline" value={n.headline} onChange={(v) => set({ headline: v })} maxLength={160} />
      <TextField label="Sub-headline" value={n.subheadline} onChange={(v) => set({ subheadline: v })} maxLength={200} />
      <TextArea label="Feature story" value={n.feature} onChange={(v) => set({ feature: v })} rows={7} maxLength={2000} hint="Leave a blank line between paragraphs." />

      {n.articles.map((a, i) => (
        <div key={a.id} className={styles.item}>
          <div className={styles.itemHead}>
            <span className={styles.itemTitle}>Article {i + 1}</span>
            <button type="button" className={styles.iconBtn} onClick={() => set({ articles: n.articles.filter((x) => x.id !== a.id) })} aria-label={`Remove article ${i + 1}`}>
              <Trash2 size={16} />
            </button>
          </div>
          <TextField label="Headline" value={a.headline} onChange={(v) => setArticle(a.id, { headline: v })} maxLength={140} />
          <TextArea label="Story" value={a.body} onChange={(v) => setArticle(a.id, { body: v })} rows={3} maxLength={600} />
        </div>
      ))}
      {n.articles.length < 5 ? (
        <Button className={styles.addBtn} variant="ghost" icon={<Plus size={16} />} onClick={() => set({ articles: [...n.articles, { id: uid(), headline: '', body: '' }] })}>
          Add an article
        </Button>
      ) : null}
    </div>
  );
}
