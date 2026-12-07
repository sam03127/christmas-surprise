import { useCallback, useEffect, useMemo, useState } from 'react';
import { EMPTY_SURPRISE, SAMPLE_SURPRISE } from '../../data/sample-surprise.js';
import type { SurpriseData } from '../../types/surprise.js';
import { validateSurprise } from '../../utils/validation.js';

/** localStorage key holding the creator's in-progress draft. */
export const DRAFT_KEY = 'christmas-unwrapped:draft:v1';

/**
 * Reads the saved draft from this browser.
 * @returns the saved draft, or null when none exists or it cannot be parsed
 */
export function loadDraft(): SurpriseData | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as SurpriseData) : null;
  } catch {
    return null;
  }
}

/** Result of {@link useStudio}. */
export interface StudioState {
  data: SurpriseData;
  update: (patch: Partial<SurpriseData>) => void;
  reset: (kind: 'sample' | 'empty') => void;
  issues: ReturnType<typeof validateSurprise>;
  /** True when the draft could not be saved locally (e.g. storage full). */
  saveFailed: boolean;
}

/**
 * Holds the creator's draft, validates it live and auto-saves it to this browser.
 * @returns the draft, an updater, a reset helper and the current validation issues
 */
export function useStudio(): StudioState {
  const [data, setData] = useState<SurpriseData>(() => loadDraft() ?? SAMPLE_SURPRISE);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    }, 400);
    return () => window.clearTimeout(t);
  }, [data]);

  const update = useCallback((patch: Partial<SurpriseData>) => setData((prev) => ({ ...prev, ...patch })), []);
  const reset = useCallback((kind: 'sample' | 'empty') => setData(kind === 'sample' ? SAMPLE_SURPRISE : EMPTY_SURPRISE), []);
  const issues = useMemo(() => validateSurprise(data), [data]);

  return { data, update, reset, issues, saveFailed };
}
