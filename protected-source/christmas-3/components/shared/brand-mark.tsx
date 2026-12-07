import styles from './brand-mark.module.css';

/** Props for {@link BrandMark}. */
export interface BrandMarkProps {
  /** `wordmark` shows the product name above GREY FX; `maker` shows only the studio signature. */
  variant?: 'wordmark' | 'maker';
}

/**
 * The CHRISTMAS UNWRAPPED / GREY FX brand signature.
 * @param props - which signature to show
 * @returns the brand lock-up
 */
export function BrandMark({ variant = 'wordmark' }: BrandMarkProps) {
  return (
    <div className={styles.mark}>
      {variant === 'wordmark' ? <span className={styles.product}>Christmas Unwrapped</span> : null}
      <span className={styles.maker}>
        <i aria-hidden="true" />
        GREY FX
        <i aria-hidden="true" />
      </span>
    </div>
  );
}
