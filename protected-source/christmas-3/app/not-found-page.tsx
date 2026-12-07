import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Snowfall } from '../components/shared/snowfall.js';
import { BrandMark } from '../components/shared/brand-mark.js';
import styles from './not-found-page.module.css';

/**
 * Custom not-found page, also used for unknown or unavailable surprise links.
 * @returns the not-found screen
 */
export function NotFoundPage() {
  return (
    <main className={styles.page}>
      <Snowfall count={70} speed={0.8} />
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Nothing under this tree</p>
        <h1 className={styles.title}>This gift isn’t here.</h1>
        <p className={styles.text}>The link may have expired, been taken down, or been typed a little wrong. Ask whoever sent it for a fresh one.</p>
        <Link to="/" className={styles.link}><ArrowLeft size={16} /> Back to Christmas Unwrapped</Link>
        <BrandMark variant="maker" />
      </div>
    </main>
  );
}
