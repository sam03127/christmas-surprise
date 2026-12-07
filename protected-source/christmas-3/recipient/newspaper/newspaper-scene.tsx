import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { EASE } from '../../design/motion.js';
import { toParagraphs } from '../../utils/id.js';
import type { NewspaperContent } from '../../types/surprise.js';
import styles from './newspaper-scene.module.css';

/** Props for {@link NewspaperScene}. */
export interface NewspaperSceneProps {
  content: NewspaperContent;
  recipientName: string;
  onNext: () => void;
}

/**
 * Scene 2 — THE CHRISTMAS TIMES. The paper unfolds on entry; short articles open on tap.
 * @param props - newspaper content, recipient name and continue handler
 * @returns the newspaper scene
 */
export function NewspaperScene({ content, recipientName, onNext }: NewspaperSceneProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const paragraphs = toParagraphs(content.feature);

  return (
    <div className={styles.scene}>
      <motion.article
        className={styles.paper}
        initial={{ opacity: 0, rotateX: -18, y: 50, scale: 0.96 }}
        animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
        transition={{ duration: 1.2, ease: EASE }}
        style={{ transformPerspective: 1400, transformOrigin: 'top center' }}
      >
        <header className={styles.masthead}>
          <div className={styles.meta}>
            <span>Vol. MMXXV</span>
            <span>{content.date}</span>
            <span>Free of charge</span>
          </div>
          <h2 className={styles.title}>{content.masthead || 'The Christmas Times'}</h2>
          <div className={styles.rule} aria-hidden="true" />
          <p className={styles.edition}>Special edition for {recipientName}</p>
        </header>

        <section className={styles.lead}>
          <h3 className={styles.headline}>{content.headline}</h3>
          {content.subheadline ? <p className={styles.deck}>{content.subheadline}</p> : null}
          <div className={styles.columns}>
            {paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? styles.dropcap : undefined}>{p}</p>
            ))}
          </div>
        </section>

        {content.articles.length > 0 ? (
          <section className={styles.more} aria-label="More stories">
            {content.articles.map((a) => {
              const open = openId === a.id;
              return (
                <div key={a.id} className={styles.story}>
                  <button type="button" className={styles.storyBtn} aria-expanded={open} onClick={() => setOpenId(open ? null : a.id)}>
                    <span>{a.headline}</span>
                    <ChevronDown size={18} className={open ? styles.flip : undefined} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.p
                        className={styles.storyBody}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                      >
                        {a.body}
                      </motion.p>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </section>
        ) : null}
      </motion.article>

      <motion.div className={styles.next} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        <Button variant="ghost" icon={<ArrowRight size={18} />} onClick={onNext}>
          Continue
        </Button>
      </motion.div>
    </div>
  );
}
