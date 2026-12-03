import { createClient } from '@supabase/supabase-js';

// Client public (clé "anon") : lecture des contenus publics uniquement, protégée par RLS.
export function supabasePublic() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
