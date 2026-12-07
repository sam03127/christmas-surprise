import { createClient } from 'npm:@supabase/supabase-js@2';
// @ts-ignore Deno requires the extension in runtime imports.
import { handleOptions, jsonResponse } from '../_shared/http.ts';

Deno.serve(async (request: Request) => {
  const preflight = handleOptions(request);
  if (preflight) return preflight;
  if (request.method !== 'POST') return jsonResponse({ error: 'Use POST to load a surprise.' }, 405);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'The request must contain valid JSON.' }, 400);
  }
  if (typeof body !== 'object' || body === null || !('slug' in body) || typeof body.slug !== 'string' || !/^[a-f0-9]{48}$/.test(body.slug)) {
    return jsonResponse({ error: 'The surprise link is invalid.' }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Loading surprises requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY function secrets.');
    return jsonResponse({ error: 'The Supabase read function is not configured.' }, 503);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  const { data, error } = await admin.from('surprises').select('content').eq('slug', body.slug).maybeSingle();
  if (error) {
    console.error('Could not load a published surprise:', error.message);
    return jsonResponse({ error: 'The published surprise could not be loaded.' }, 500);
  }
  if (!data) return jsonResponse({ error: 'This surprise link is unavailable.' }, 404);
  return jsonResponse({ data: data.content });
});
