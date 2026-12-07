import { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { useHref } from 'react-router-dom';
import styles from './live-preview.module.css';

/**
 * Live preview of the recipient experience in a real iframe, so phone and desktop modes use
 * genuine responsive breakpoints. It reads the same auto-saved draft as the editor and
 * refreshes as the creator types.
 * @returns the preview with a device switch
 */
export function LivePreview() {
  const [mode, setMode] = useState<'mobile' | 'desktop'>('mobile');
  const previewUrl = useHref('/preview/draft');

  return (
    <div className={styles.wrap}>
      <div className={styles.bar} role="group" aria-label="Preview device">
        <button type="button" className={mode === 'mobile' ? styles.on : ''} aria-pressed={mode === 'mobile'} onClick={() => setMode('mobile')}>
          <Smartphone size={16} /> Mobile
        </button>
        <button type="button" className={mode === 'desktop' ? styles.on : ''} aria-pressed={mode === 'desktop'} onClick={() => setMode('desktop')}>
          <Monitor size={16} /> Desktop
        </button>
      </div>
      <div className={styles.stage}>
        <div className={`${styles.device} ${mode === 'mobile' ? styles.phone : styles.desktop}`}>
          <iframe title="Live preview of your Christmas surprise" src={previewUrl} className={styles.frame} />
        </div>
      </div>
    </div>
  );
}
