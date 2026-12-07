import { useEffect, useState } from 'react';
import { Experience } from '../experience.js';
import { DRAFT_KEY, loadDraft } from '../../creator/state/use-studio.js';
import { SAMPLE_SURPRISE } from '../../data/sample-surprise.js';
import type { SurpriseData } from '../../types/surprise.js';

/**
 * Private creator preview. Renders the creator's current draft and refreshes whenever the
 * Studio (a different document of the same origin) saves a change. The current scene is kept
 * while content updates, so edits show instantly without restarting the story.
 * @returns the experience for the saved draft
 */
export function PreviewPage() {
  const [data, setData] = useState<SurpriseData>(() => loadDraft() ?? SAMPLE_SURPRISE);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== DRAFT_KEY) return;
      const next = loadDraft();
      if (next) setData(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return <Experience data={data} />;
}
