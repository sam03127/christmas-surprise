import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import { MemoryImage } from '../../components/shared/memory-image.js';
import { compressImage, validateImageFile } from '../../utils/image.js';
import styles from './photo-picker.module.css';

/** Props for {@link PhotoPicker}. */
export interface PhotoPickerProps {
  /** Current photograph (compressed data URL). */
  url?: string;
  tone?: number;
  alt: string;
  /** Called with the compressed image, or undefined when the photo is removed. */
  onChange: (url: string | undefined) => void;
  /** Use a compact thumbnail. */
  compact?: boolean;
}

/**
 * Photo upload control: validates type and size, compresses in the browser, shows progress,
 * and supports replace and remove.
 * @param props - current image and change handler
 * @returns an uploader with preview
 */
export function PhotoPicker({ url, tone = 0, alt, onChange, compact }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      onChange(await compressImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The image could not be processed.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ''}`}>
      <div className={styles.preview}>
        {url ? <MemoryImage url={url} alt={alt} /> : <MemoryImage tone={tone} alt="Illustrated placeholder until you add a photograph" />}
        {busy ? (
          <div className={styles.busy} role="status">
            <span className={styles.bar}><i /></span>
            Preparing photo…
          </div>
        ) : null}
      </div>
      <div className={styles.actions}>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className={styles.file} onChange={(e) => pick(e.target.files?.[0])} aria-label={url ? 'Replace photograph' : 'Upload photograph'} />
        <button type="button" className={styles.btn} onClick={() => input.current?.click()} disabled={busy}>
          {url ? <RefreshCw size={15} /> : <ImagePlus size={15} />}
          {url ? 'Replace' : 'Upload photo'}
        </button>
        {url ? (
          <button type="button" className={styles.btn} onClick={() => onChange(undefined)} disabled={busy} aria-label="Remove photograph">
            <Trash2 size={15} />
            Remove
          </button>
        ) : null}
      </div>
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
    </div>
  );
}
