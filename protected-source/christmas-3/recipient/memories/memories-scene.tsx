import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { ChristmasTree } from '../../components/shared/christmas-tree.js';
import { MemoryImage } from '../../components/shared/memory-image.js';
import { EASE } from '../../design/motion.js';
import type { Memory } from '../../types/surprise.js';
import styles from './memories-scene.module.css';

/** Props for {@link MemoriesScene}. */
export interface MemoriesSceneProps {
  memories: Memory[];
  onNext: () => void;
}

/** Ornament positions (% of the tree box). Cycled when there are more memories than slots. */
const SLOTS: Array<[number, number]> = [
  [50, 36], [38, 52], [62, 55], [28, 70], [50, 68], [72, 71], [20, 84], [40, 84], [60, 84], [80, 84],
];

/**
 * Scene 3 — Memory Wonderland. Each memory hangs on the tree as a golden ornament; tapping one
 * reveals the photograph, caption and story. On small screens the story opens as a bottom sheet.
 * @param props - memories and continue handler
 * @returns the memories scene
 */
export function MemoriesScene({ memories, onNext }: MemoriesSceneProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const active = memories.find((m) => m.id === activeId) ?? null;

  const open = (id: string) => {
    setActiveId(id);
    setSeen((prev) => new Set(prev).add(id));
  };

  return (
    <div className={styles.scene}>
      <motion.header className={styles.head} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}>
        <p className={styles.eyebrow}>Memory Wonderland</p>
        <h2 className={styles.title}>Every ornament holds a moment</h2>
        <p className={styles.hint}>Tap an ornament to open a memory · {seen.size} of {memories.length} found</p>
      </motion.header>

      <div className={styles.stage}>
        <div className={styles.tree}>
          <ChristmasTree lit>
            {memories.map((m, i) => {
              const [x, y] = SLOTS[i % SLOTS.length];
              const offset = Math.floor(i / SLOTS.length) * 4;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`${styles.ornament} ${seen.has(m.id) ? styles.seen : ''}`}
                  style={{ left: `${x + offset}%`, top: `${y}%`, animationDelay: `${i * 0.35}s` }}
                  onClick={() => open(m.id)}
                  aria-label={`Open memory: ${m.caption}`}
                >
                  <span className={styles.bauble} />
                </button>
              );
            })}
          </ChristmasTree>
        </div>

        <ul className={styles.floating} aria-label="Memories">
          {memories.map((m, i) => (
            <motion.li
              key={m.id}
              className={styles.polaroidItem}
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: (i % 2 === 0 ? -1 : 1) * (2 + (i % 3)) }}
              transition={{ delay: 0.5 + i * 0.12, duration: 0.9, ease: EASE }}
            >
              <button type="button" className={styles.polaroid} onClick={() => open(m.id)}>
                <span className={styles.photo}><MemoryImage url={m.url} tone={m.tone} alt={m.caption} /></span>
                <span className={styles.caption}>{m.caption}</span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className={styles.next}>
        <Button variant="ghost" icon={<ArrowRight size={18} />} onClick={onNext}>
          Continue
        </Button>
      </div>

      <AnimatePresence>
        {active ? (
          <motion.div className={styles.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveId(null)} role="presentation">
            <motion.div
              className={styles.card}
              role="dialog"
              aria-modal="true"
              aria-label={active.caption}
              initial={{ opacity: 0, y: 60, scale: 0.94, rotate: -2 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, y: 40, scale: 0.96 }}
              transition={{ duration: 0.6, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <button type="button" className={styles.close} onClick={() => setActiveId(null)} aria-label="Close memory">
                <X size={18} />
              </button>
              <div className={styles.cardPhoto}><MemoryImage url={active.url} tone={active.tone} alt={active.caption} /></div>
              <div className={styles.cardText}>
                <h3>{active.caption}</h3>
                <p>{active.description}</p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
