import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { ChristmasTree } from '../../components/shared/christmas-tree.js';
import { BrandMark } from '../../components/shared/brand-mark.js';
import { EASE, rise, stagger } from '../../design/motion.js';
import styles from './entrance-scene.module.css';

/** Props for {@link EntranceScene}. */
export interface EntranceSceneProps {
  recipientName: string;
  creatorName: string;
  greeting: string;
  onNext: () => void;
}

/**
 * Scene 1 — the cinematic entrance. The tree stays dim until "Unwrap Your Christmas" is pressed,
 * then the lights come on and the recipient's name is revealed.
 * @param props - recipient, creator, greeting and the continue handler
 * @returns the entrance scene
 */
export function EntranceScene({ recipientName, creatorName, greeting, onNext }: EntranceSceneProps) {
  const [unwrapped, setUnwrapped] = useState(false);

  return (
    <div className={styles.scene}>
      <div className={styles.treeWrap}>
        <ChristmasTree lit={unwrapped} />
        <div className={`${styles.pool} ${unwrapped ? styles.poolOn : ''}`} aria-hidden="true" />
      </div>

      <div className={styles.copy}>
        <AnimatePresence mode="wait">
          {!unwrapped ? (
            <motion.div key="intro" variants={stagger(0.25, 0.4)} initial="hidden" animate="show" exit={{ opacity: 0, y: -12, transition: { duration: 0.5 } }} className={styles.block}>
              <motion.p variants={rise} className={styles.eyebrow}>A gift from {creatorName || 'someone who cares'}</motion.p>
              <motion.h1 variants={rise} className={styles.title}>Something magical is waiting for you…</motion.h1>
              <motion.div variants={rise}>
                <Button size="lg" icon={<Sparkles size={18} />} onClick={() => setUnwrapped(true)}>
                  Unwrap Your Christmas
                </Button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div key="open" variants={stagger(0.35, 0.5)} initial="hidden" animate="show" className={styles.block}>
              <motion.p variants={rise} className={styles.eyebrow}>This Christmas is for</motion.p>
              <motion.h1 variants={rise} className={styles.name}>{recipientName || 'You'}</motion.h1>
              <motion.p variants={rise} className={styles.greeting}>{greeting}</motion.p>
              <motion.div variants={rise}>
                <Button size="lg" variant="ghost" icon={<ArrowRight size={18} />} onClick={onNext}>
                  Begin
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div className={styles.brand} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1.2, ease: EASE }}>
        <BrandMark variant="maker" />
      </motion.div>
    </div>
  );
}
