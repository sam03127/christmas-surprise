import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Snowfall } from '../components/shared/snowfall.js';
import { sceneTransition } from '../design/motion.js';
import { getTheme } from '../data/themes.js';
import type { SurpriseData } from '../types/surprise.js';
import { EntranceScene } from './entrance/entrance-scene.js';
import { NewspaperScene } from './newspaper/newspaper-scene.js';
import { MemoriesScene } from './memories/memories-scene.js';
import { GiftsScene } from './gifts/gifts-scene.js';
import { LetterScene } from './letter/letter-scene.js';
import { EndingScene } from './ending/ending-scene.js';
import { SceneProgress } from './scene-progress.js';
import styles from './experience.module.css';

/** Props for {@link Experience}. */
export interface ExperienceProps {
  data: SurpriseData;
  /** Called by the finale's share button. Omit in preview. */
  onShare?: () => void;
  /** Render inside a bounded frame (creator preview) instead of the full viewport. */
  contained?: boolean;
}

type SceneKey = 'entrance' | 'newspaper' | 'memories' | 'gifts' | 'letter' | 'ending';

const LABELS: Record<SceneKey, string> = {
  entrance: 'Entrance',
  newspaper: 'The Christmas Times',
  memories: 'Memory Wonderland',
  gifts: 'Mystery Gift Room',
  letter: 'Christmas Letter',
  ending: 'Finale',
};

/**
 * The complete recipient experience: six scenes played in order, honouring the creator's
 * enabled sections and chosen theme.
 * @param props - the surprise content and optional share handler
 * @returns the full-screen themed experience
 */
export function Experience({ data, onShare, contained = false }: ExperienceProps) {
  const theme = getTheme(data.theme);
  const scenes = useMemo<SceneKey[]>(() => {
    const list: SceneKey[] = ['entrance'];
    if (data.sections.newspaper) list.push('newspaper');
    if (data.sections.memories && data.memories.length) list.push('memories');
    if (data.sections.gifts && data.gifts.length) list.push('gifts');
    if (data.sections.letter) list.push('letter');
    list.push('ending');
    return list;
  }, [data.sections, data.memories.length, data.gifts.length]);

  const [index, setIndex] = useState(0);
  const current = scenes[Math.min(index, scenes.length - 1)];
  const next = () => setIndex((i) => Math.min(i + 1, scenes.length - 1));
  const stageRef = useRef<HTMLElement>(null);

  // Every scene starts at the top, regardless of how far the previous one was scrolled.
  useEffect(() => {
    stageRef.current?.scrollTo({ top: 0 });
  }, [current]);

  const renderScene = () => {
    switch (current) {
      case 'entrance':
        return <EntranceScene recipientName={data.recipientName} creatorName={data.creatorName} greeting={data.greeting} onNext={next} />;
      case 'newspaper':
        return <NewspaperScene content={data.newspaper} recipientName={data.recipientName} onNext={next} />;
      case 'memories':
        return <MemoriesScene memories={data.memories} onNext={next} />;
      case 'gifts':
        return <GiftsScene gifts={data.gifts} onNext={next} />;
      case 'letter':
        return <LetterScene letter={data.letter} creatorName={data.creatorName} onNext={next} />;
      default:
        return <EndingScene recipientName={data.recipientName} closing={data.closing} onReplay={() => setIndex(0)} onShare={onShare} />;
    }
  };

  return (
    <div
      className={`${styles.root} ${contained ? styles.contained : ''}`}
      style={theme.vars as React.CSSProperties}
      data-theme={theme.id}
    >
      <div className={styles.backdrop} aria-hidden="true" />
      <Snowfall count={theme.snow.count} speed={theme.snow.speed} color={theme.snow.color} />
      <div className={styles.vignette} aria-hidden="true" />

      <main className={styles.stage} ref={stageRef}>
        <AnimatePresence mode="wait">
          <motion.div key={current} className={styles.scene} {...sceneTransition}>
            {renderScene()}
          </motion.div>
        </AnimatePresence>
      </main>

      <SceneProgress total={scenes.length} index={index} label={LABELS[current]} />
    </div>
  );
}
