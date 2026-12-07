import { motion } from 'framer-motion';
import { RotateCcw, Share2 } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { ChristmasTree } from '../../components/shared/christmas-tree.js';
import { BrandMark } from '../../components/shared/brand-mark.js';
import { rise, stagger } from '../../design/motion.js';
import styles from './ending-scene.module.css';

/** Props for {@link EndingScene}. */
export interface EndingSceneProps {
  recipientName: string;
  closing: string;
  onReplay: () => void;
  /** Optional; when provided a share button is shown. */
  onShare?: () => void;
}

/**
 * Scene 6 — The Final Christmas Moment: the tree in full light and a personal closing line.
 * @param props - recipient, closing message, replay and optional share handler
 * @returns the finale scene
 */
export function EndingScene({ recipientName, closing, onReplay, onShare }: EndingSceneProps) {
  return (
    <div className={styles.scene}>
      <motion.div className={styles.tree} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6 }}>
        <ChristmasTree lit />
      </motion.div>
      <motion.div className={styles.copy} variants={stagger(0.5, 0.8)} initial="hidden" animate="show">
        <motion.h1 variants={rise} className={styles.title}>
          Merry Christmas, <span>{recipientName}!</span>
        </motion.h1>
        <motion.p variants={rise} className={styles.closing}>{closing}</motion.p>
        <motion.div variants={rise} className={styles.actions}>
          <Button variant="ghost" icon={<RotateCcw size={17} />} onClick={onReplay}>
            Replay the Experience
          </Button>
          {onShare ? (
            <Button variant="quiet" icon={<Share2 size={17} />} onClick={onShare}>
              Share
            </Button>
          ) : null}
        </motion.div>
        <motion.div variants={rise} className={styles.brand}>
          <BrandMark variant="maker" />
        </motion.div>
      </motion.div>
    </div>
  );
}
