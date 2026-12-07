import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DemoPage } from './demo-page.js';
import { NotFoundPage } from '../../app/not-found-page.js';
import { Experience } from '../experience.js';
import { getPublishedSurprise } from '../../utils/supabase.js';
import type { SurpriseData } from '../../types/surprise.js';
import styles from './surprise-page.module.css';

type LoadState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: SurpriseData };

/**
 * Public recipient route `/christmas/:slug`.
 * The demo is local; published surprises are loaded by their private share slug.
 * @returns the demo, published experience, or an explicit loading/error state
 */
export function SurprisePage() {
  const { slug } = useParams();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [shareMessage, setShareMessage] = useState('');

  useEffect(() => {
    if (!slug || slug === 'demo') return;
    let active = true;
    setState({ status: 'loading' });
    getPublishedSurprise(slug)
      .then((data) => {
        if (active) setState(data ? { status: 'ready', data } : { status: 'not-found' });
      })
      .catch((error: unknown) => {
        if (active) setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'The surprise could not be loaded.',
        });
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `Christmas surprise for ${state.status === 'ready' ? state.data.recipientName : ''}`, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareMessage('Link copied to clipboard.');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareMessage(error instanceof Error ? error.message : 'The link could not be shared.');
    }
  };

  if (slug === 'demo') return <DemoPage />;
  if (state.status === 'loading') {
    return <main className={styles.loading} role="status">Unwrapping the surprise…</main>;
  }
  if (state.status === 'not-found') return <NotFoundPage />;
  if (state.status === 'error') {
    return <main className={styles.loading} role="alert">{state.message}</main>;
  }
  return (
    <>
      <Experience data={state.data} onShare={() => void share()} />
      {shareMessage ? <p role="status" className={styles.shareMessage}>{shareMessage}</p> : null}
    </>
  );
}
