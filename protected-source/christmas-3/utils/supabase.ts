import type { SurpriseData } from '../types/surprise.js';

const projectUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '');
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;
const publicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL?.replace(/\/+$/, '');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isSurpriseData(value: unknown): value is SurpriseData {
  if (!isRecord(value) || !isRecord(value.newspaper) || !isRecord(value.sections)) return false;
  const stringKeys = ['creatorName', 'recipientName', 'relationship', 'greeting', 'letter', 'closing'];
  if (!stringKeys.every((key) => isString(value[key]))) return false;
  if (!['evergreen', 'velvet', 'golden', 'snowfall', 'classic'].includes(String(value.theme))) return false;
  if (!['newspaper', 'memories', 'gifts', 'letter'].every((key) => typeof value.sections[key] === 'boolean')) return false;
  if (!['masthead', 'headline', 'subheadline', 'date', 'feature'].every((key) => isString(value.newspaper[key]))) return false;
  if (!Array.isArray(value.newspaper.articles) || !Array.isArray(value.memories) || !Array.isArray(value.gifts)) return false;
  if (!value.newspaper.articles.every((article) => isRecord(article) && isString(article.id) && isString(article.headline) && isString(article.body))) return false;
  if (!value.memories.every((memory) => isRecord(memory)
    && isString(memory.id)
    && isString(memory.caption)
    && isString(memory.description)
    && typeof memory.tone === 'number'
    && (memory.url === undefined || isString(memory.url)))) return false;
  return value.gifts.every((gift) => isRecord(gift)
    && isString(gift.id)
    && isString(gift.title)
    && isString(gift.message)
    && (gift.imageUrl === undefined || isString(gift.imageUrl))
    && (gift.memory === undefined || isString(gift.memory)));
}

/** Whether the public Supabase URL and key are available to the browser app. */
export function isSupabaseConfigured(): boolean {
  if (!projectUrl || !publicKey) return false;
  try {
    const url = new URL(projectUrl);
    return url.protocol === 'https:' || url.hostname === 'localhost';
  } catch {
    return false;
  }
}

async function invokeFunction(name: string, body: unknown, notFoundIsNull = false): Promise<unknown | null> {
  if (!isSupabaseConfigured() || !projectUrl || !publicKey) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the app.');
  }

  const response = await fetch(`${projectUrl}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: publicKey,
      Authorization: `Bearer ${publicKey}`,
    },
    body: JSON.stringify(body),
  });

  if (notFoundIsNull && response.status === 404) return null;

  const responseText = await response.text();
  let payload: unknown;
  if (response.headers.get('content-type')?.includes('application/json')) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new Error(`Supabase function "${name}" returned an invalid response.`);
    }
  } else {
    payload = responseText;
  }

  if (!response.ok) {
    const message = isRecord(payload) && isString(payload.error)
      ? payload.error
      : `Supabase function "${name}" failed with status ${response.status}.`;
    throw new Error(message);
  }

  return payload;
}

/** Publishes a validated surprise and returns its shareable URL. */
export async function publishSurprise(data: SurpriseData): Promise<string> {
  const result = await invokeFunction('publish', { data });
  if (!isRecord(result) || !isString(result.slug) || !/^[a-f0-9]{48}$/.test(result.slug)) {
    throw new Error('Supabase did not return a valid published link.');
  }
  return `${publicSiteUrl || window.location.origin}/christmas/${result.slug}`;
}

/** Loads a published surprise by its unguessable share slug. */
export async function getPublishedSurprise(slug: string): Promise<SurpriseData | null> {
  if (!/^[a-f0-9]{48}$/.test(slug)) return null;
  const result = await invokeFunction('get-surprise', { slug }, true);
  if (result === null) return null;
  if (!isRecord(result) || !isSurpriseData(result.data)) {
    throw new Error('The published surprise returned invalid content.');
  }
  return result.data;
}
