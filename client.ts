// Base API client — routes every call through Supabase Edge Functions
// No @supabase/supabase-js dependency. All auth uses our own JWT.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

function fnUrl(name: string) {
  return `${SUPABASE_URL}/functions/v1/${name}`;
}

function authHeaders(token?: string | null): Record<string, string> {
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
    // Supabase requires the anon key to allow Edge Function invocation
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  };
  if (token) {
    // Pass our own JWT as a secondary header for data-level auth
    h['X-GB-Token'] = token;
  }
  return h;
}

export async function callFn<T = unknown>(
  name: string,
  body: unknown,
  token?: string | null
): Promise<T> {
  const res = await fetch(fnUrl(name), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response from ${name}: ${text}`);
  }

  if (!res.ok) {
    const err = (data as { error?: string })?.error;
    throw new Error(err ?? `${name} failed (${res.status})`);
  }
  return data as T;
}

// Streaming fetch — returns the raw Response for SSE / streaming endpoints
export async function callFnStream(
  name: string,
  body: unknown,
  token?: string | null
): Promise<Response> {
  const res = await fetch(fnUrl(name), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${name} stream failed (${res.status}): ${text}`);
  }
  return res;
}

// Multipart form post (used for speech-to-text audio upload)
export async function callFnForm(
  name: string,
  formData: FormData,
  token?: string | null
): Promise<unknown> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  };
  if (token) headers['X-GB-Token'] = token;

  const res = await fetch(fnUrl(name), {
    method: 'POST',
    headers,
    body: formData,
  });
  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response from ${name}: ${text}`);
  }
  if (!res.ok) {
    const err = (data as { error?: string })?.error;
    throw new Error(err ?? `${name} failed (${res.status})`);
  }
  return data;
}
