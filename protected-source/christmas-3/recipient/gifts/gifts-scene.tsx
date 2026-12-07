import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { EASE } from '../../design/motion.js';
import type { Gift } from '../../types/surprise.js';
import { GiftBox } from './gift-box.js';
import styles from './gifts-scene.module.css';

/** Props for {@link GiftsScene}. */
export interface GiftsSceneProps {
  gifts: Gift[];
  onNext: () => void;
}

/**
 * Scene 4 — The Mystery Gift Room. Each gift opens individually into a handwritten-style note
 * with an optional photograph and memory.
 * @param props - gifts and continue handler
 * @returns the gift room scene
 */
export function GiftsScene({ gifts, onNext }: GiftsSceneProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const active = gifts.find((g) => g.id === activeId) ?? null;

  const open = (id: string) => {
    setActiveId(id);
    setOpened((prev) => new Set(prev).add(id));
  };

  return (
    <div className={styles.scene}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>The Mystery Gift Room</p>
        <h2 className={styles.title}>Choose a gift. Open it slowly.</h2>
        <p className={styles.hint}>{opened.size} of {gifts.length} opened</p>
      </header>

      <ul className={styles.grid}>
        {gifts.map((g, i) => (
          <motion.li key={g.id} initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.18, duration: 0.9, ease: EASE }}>
            <GiftBox index={i} title={g.title} opened={opened.has(g.id)} onOpen={() => open(g.id)} />
          </motion.li>
        ))}
      </ul>

      <div className={styles.next}>
        <Button variant="ghost" icon={<ArrowRight size={18} />} onClick={onNext}>
          Continue
        </Button>
      </div>

      <AnimatePresence>
        {active ? (
          <motion.div className={styles.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveId(null)} role="presentation">
            <motion.div
              className={styles.note}
              role="dialog"
              aria-modal="true"
              aria-label={active.title}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              transition={{ duration: 0.6, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className={styles.close} onClick={() => setActiveId(null)} aria-label="Close gift">
                <X size={18} />
              </button>
              <p className={styles.noteEyebrow}>Inside the box</p>
              <h3 className={styles.noteTitle}>{active.title}</h3>
              {active.imageUrl ? <img className={styles.noteImg} src={active.imageUrl} alt={active.title} loading="lazy" decoding="async" /> : null}
              <p className={styles.noteMessage}>{active.message}</p>
              {active.memory ? <p className={styles.noteMemory}>“{active.memory}”</p> : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
