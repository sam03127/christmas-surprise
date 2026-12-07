import { useEffect, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, CloudOff, Copy, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '../../components/ui/button.js';
import type { SurpriseData } from '../../types/surprise.js';
import type { ValidationIssue, StudioSection } from '../../utils/validation.js';
import { isSupabaseConfigured, publishSurprise } from '../../utils/supabase.js';
import styles from './publish-panel.module.css';

/** Props for {@link PublishPanel}. */
export interface PublishPanelProps {
  data: SurpriseData;
  issues: ValidationIssue[];
  onJump: (section: StudioSection) => void;
  saveFailed: boolean;
}

/**
 * Publishing step. It validates the draft and creates a share link through the Supabase
 * publishing function.
 * @param props - draft, validation issues, jump handler and local-save status
 * @returns the publishing panel
 */
export function PublishPanel({ data, issues, onJump, saveFailed }: PublishPanelProps) {
  const ready = issues.length === 0;
  const configured = isSupabaseConfigured();
  const [publishing, setPublishing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setShareUrl(null);
    setError(null);
    setCopied(false);
  }, [data]);

  const publish = async () => {
    setPublishing(true);
    setError(null);
    setShareUrl(null);
    try {
      setShareUrl(await publishSurprise(data));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Publishing failed unexpectedly.');
    } finally {
      setPublishing(false);
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The link could not be copied.');
    }
  };

  const message = `A Christmas surprise for ${data.recipientName}: ${shareUrl ?? ''}`;

  return (
    <div className={styles.stack}>
      <p className={styles.intro}>Publishing saves your surprise and creates a private link. Before it can go live we check that everything the recipient will see is complete.</p>

      {ready ? (
        <p className={styles.ok}><CheckCircle2 size={18} /> Your surprise is complete and ready to publish.</p>
      ) : (
        <div className={styles.issues} role="alert">
          <p className={styles.warn}><AlertTriangle size={18} /> {issues.length} {issues.length === 1 ? 'thing needs' : 'things need'} attention</p>
          <ul>
            {issues.map((i, n) => (
              <li key={n}>
                <button type="button" onClick={() => onJump(i.section)}>{i.message}</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!configured ? (
        <div className={styles.backend}>
          <CloudOff size={18} />
          <div>
            <strong>Supabase setup is required</strong>
            <p>Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then apply the Supabase migration and deploy the publishing functions. No link is created until that setup is complete.</p>
          </div>
        </div>
      ) : null}

      <Button size="lg" disabled={!ready || !configured || publishing} onClick={() => void publish()}>
        {publishing ? 'Publishing…' : 'Publish & get link'}
      </Button>
      {error ? <p className={styles.fail} role="alert">{error}</p> : null}
      {shareUrl ? (
        <div className={styles.published} aria-live="polite">
          <h2>Your surprise is published</h2>
          <a className={styles.shareUrl} href={shareUrl} target="_blank" rel="noreferrer">{shareUrl}<ExternalLink size={15} /></a>
          <div className={styles.shareActions}>
            <Button variant="ghost" icon={copied ? <Check size={16} /> : <Copy size={16} />} onClick={() => void copyLink()}>
              {copied ? 'Copied' : 'Copy link'}
            </Button>
            <a className={styles.shareButton} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
              Share on WhatsApp
            </a>
          </div>
          <div className={styles.qr}>
            <QRCodeSVG value={shareUrl} size={180} level="M" />
            <span>Scan to open the surprise</span>
          </div>
        </div>
      ) : null}
      {saveFailed ? <p className={styles.fail} role="alert">Your browser could not save this draft locally. Try removing a few large photos.</p> : null}
    </div>
  );
}
