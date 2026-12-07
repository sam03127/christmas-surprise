import { createClient } from 'npm:@supabase/supabase-js@2';
// @ts-ignore Deno requires the extension in runtime imports.
import { handleOptions, jsonResponse } from '../_shared/http.ts';

const MAX_REQUEST_BYTES = 12 * 1024 * 1024;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const BUCKET = 'surprise-photos';

interface Article {
  id: string;
  headline: string;
  body: string;
}

interface Memory {
  id: string;
  caption: string;
  description: string;
  tone: number;
  url?: string;
}

interface Gift {
  id: string;
  title: string;
  message: string;
  imageUrl?: string;
  memory?: string;
}

interface SurpriseData {
  creatorName: string;
  recipientName: string;
  relationship: string;
  greeting: string;
  theme: string;
  newspaper: {
    masthead: string;
    headline: string;
    subheadline: string;
    date: string;
    feature: string;
    articles: Article[];
  };
  memories: Memory[];
  gifts: Gift[];
  letter: string;
  closing: string;
  sections: {
    newspaper: boolean;
    memories: boolean;
    gifts: boolean;
    letter: boolean;
  };
}

interface PreparedPhoto {
  path: string;
  bytes: Uint8Array;
  kind: 'memory' | 'gift';
  index: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.length <= maxLength;
}

function isSurpriseData(value: unknown): value is SurpriseData {
  if (!isRecord(value) || !isRecord(value.newspaper) || !isRecord(value.sections)) return false;
  if (!['creatorName', 'recipientName', 'relationship', 'greeting', 'letter', 'closing'].every((key) => isText(value[key], 6000))) return false;
  if (!['evergreen', 'velvet', 'golden', 'snowfall', 'classic'].includes(String(value.theme))) return false;
  if (!['newspaper', 'memories', 'gifts', 'letter'].every((key) => typeof value.sections[key] === 'boolean')) return false;
  const newspaper = value.newspaper;
  if (!['masthead', 'headline', 'subheadline', 'date', 'feature'].every((key) => isText(newspaper[key], 6000))) return false;
  if (!Array.isArray(newspaper.articles) || newspaper.articles.length > 10
    || !newspaper.articles.every((article) => isRecord(article)
      && isText(article.id, 100)
      && isText(article.headline, 200)
      && isText(article.body, 3000))) return false;
  if (!Array.isArray(value.memories) || value.memories.length > 10
    || !value.memories.every((memory) => isRecord(memory)
      && isText(memory.id, 100)
      && isText(memory.caption, 100)
      && isText(memory.description, 1000)
      && typeof memory.tone === 'number'
      && (memory.url === undefined || isText(memory.url, MAX_REQUEST_BYTES)))) return false;
  return Array.isArray(value.gifts) && value.gifts.length <= 6
    && value.gifts.every((gift) => isRecord(gift)
      && isText(gift.id, 100)
      && isText(gift.title, 100)
      && isText(gift.message, 1000)
      && (gift.imageUrl === undefined || isText(gift.imageUrl, MAX_REQUEST_BYTES))
      && (gift.memory === undefined || isText(gift.memory, 300)));
}

function preparePhoto(value: string, path: string, kind: PreparedPhoto['kind'], index: number): PreparedPhoto {
  const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) throw new Error('Photos must be compressed JPEG images.');
  const binary = atob(match[1]);
  if (binary.length > MAX_PHOTO_BYTES) throw new Error('A photo is larger than the 5 MB publishing limit.');
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return { path, bytes, kind, index };
}

Deno.serve(async (request: Request) => {
  const preflight = handleOptions(request);
  if (preflight) return preflight;
  if (request.method !== 'POST') return jsonResponse({ error: 'Use POST to publish a surprise.' }, 405);

  const declaredLength = Number(request.headers.get('content-length') ?? '0');
  if (declaredLength > MAX_REQUEST_BYTES) return jsonResponse({ error: 'The draft is too large to publish.' }, 413);

  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_REQUEST_BYTES) {
      return jsonResponse({ error: 'The draft is too large to publish.' }, 413);
    }
    body = JSON.parse(raw);
  } catch {
    return jsonResponse({ error: 'The publish request must contain valid JSON.' }, 400);
  }

  if (!isRecord(body) || !isSurpriseData(body.data)) {
    return jsonResponse({ error: 'The surprise content is incomplete or invalid.' }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Publishing requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY function secrets.');
    return jsonResponse({ error: 'The Supabase publishing function is not configured.' }, 503);
  }

  const slugBytes = crypto.getRandomValues(new Uint8Array(24));
  const slug = Array.from(slugBytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const data = structuredClone(body.data);
  const photos: PreparedPhoto[] = [];

  try {
    data.memories.forEach((memory, index) => {
      if (memory.url?.startsWith('data:')) photos.push(preparePhoto(memory.url, `${slug}/memories/${index}.jpg`, 'memory', index));
      else if (memory.url && !memory.url.startsWith('https://')) throw new Error('A memory photo has an unsupported URL.');
    });
    data.gifts.forEach((gift, index) => {
      if (gift.imageUrl?.startsWith('data:')) photos.push(preparePhoto(gift.imageUrl, `${slug}/gifts/${index}.jpg`, 'gift', index));
      else if (gift.imageUrl && !gift.imageUrl.startsWith('https://')) throw new Error('A gift photo has an unsupported URL.');
    });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'A photo could not be prepared.' }, 400);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  const uploadedPaths: string[] = [];
  try {
    for (const photo of photos) {
      const { error } = await admin.storage.from(BUCKET).upload(photo.path, photo.bytes, {
        contentType: 'image/jpeg',
        upsert: false,
        cacheControl: '31536000',
      });
      if (error) throw new Error(`Photo upload failed: ${error.message}`);
      uploadedPaths.push(photo.path);
      const { data: publicUrl } = admin.storage.from(BUCKET).getPublicUrl(photo.path);
      if (photo.kind === 'memory') data.memories[photo.index].url = publicUrl.publicUrl;
      else data.gifts[photo.index].imageUrl = publicUrl.publicUrl;
    }

    const { error } = await admin.from('surprises').insert({ slug, content: data });
    if (error) throw new Error(`The surprise could not be saved: ${error.message}`);
    return jsonResponse({ slug });
  } catch (error) {
    if (uploadedPaths.length) {
      const { error: cleanupError } = await admin.storage.from(BUCKET).remove(uploadedPaths);
      if (cleanupError) console.error('Could not remove photos after a failed publish:', cleanupError.message);
    }
    console.error('Publishing failed:', error);
    return jsonResponse({ error: error instanceof Error ? error.message : 'Publishing failed unexpectedly.' }, 500);
  }
});
