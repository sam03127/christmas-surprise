import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MailOpen } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { EASE } from '../../design/motion.js';
import { toParagraphs } from '../../utils/id.js';
import styles from './letter-scene.module.css';

/** Props for {@link LetterScene}. */
export interface LetterSceneProps {
  letter: string;
  creatorName: string;
  onNext: () => void;
}

/**
 * Scene 5 — The Christmas Letter. A sealed envelope opens to reveal the creator's handwritten-style letter.
 * @param props - letter text, signer and continue handler
 * @returns the letter scene
 */
export function LetterScene({ letter, creatorName, onNext }: LetterSceneProps) {
  const [open, setOpen] = useState(false);
  const paragraphs = toParagraphs(letter);

  return (
    <div className={styles.scene}>
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.div key="env" className={styles.envWrap} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40, scale: 0.94 }} transition={{ duration: 0.8, ease: EASE }}>
            <p className={styles.eyebrow}>The Christmas Letter</p>
            <div className={styles.envelope} aria-hidden="true">
              <div className={styles.flap} />
              <div className={styles.pocket} />
              <div className={styles.seal}><span>✦</span></div>
            </div>
            <Button size="lg" icon={<MailOpen size={18} />} onClick={() => setOpen(true)}>
              Open Your Letter
            </Button>
          </motion.div>
        ) : (
          <motion.div key="letter" className={styles.letterWrap} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <motion.article
              className={styles.letter}
              initial={{ opacity: 0, y: 120, scaleY: 0.2 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              transition={{ duration: 1.4, ease: EASE }}
              style={{ transformOrigin: 'top center' }}
            >
              {paragraphs.map((p, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + i * 0.35, duration: 0.8 }}>
                  {p}
                </motion.p>
              ))}
              <motion.p className={styles.sign} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 + paragraphs.length * 0.35, duration: 1 }}>
                With all my love,
                <br />
                <span>{creatorName}</span>
              </motion.p>
            </motion.article>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 + paragraphs.length * 0.35 }}>
              <Button variant="ghost" icon={<ArrowRight size={18} />} onClick={onNext}>
                Continue
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
