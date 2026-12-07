import styles from './scene-progress.module.css';

/** Props for {@link SceneProgress}. */
export interface SceneProgressProps {
  total: number;
  index: number;
  /** Name of the current scene, announced to assistive tech. */
  label: string;
}

/**
 * A quiet row of dots showing how far the recipient has travelled through the story.
 * @param props - scene count, current index and label
 * @returns a small progress indicator
 */
export function SceneProgress({ total, index, label }: SceneProgressProps) {
  return (
    <div className={styles.wrap} role="status" aria-label={`Scene ${index + 1} of ${total}: ${label}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`${styles.dot} ${i === index ? styles.active : ''} ${i < index ? styles.done : ''}`} />
      ))}
    </div>
  );
}
