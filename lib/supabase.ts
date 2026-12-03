import { createClient } from '@supabase/supabase-js';

// Adresse et clé PUBLIQUE de Supabase (faites pour être visibles dans un site web).
// La sécurité est assurée par les règles RLS de la base de données.
// Ne mettez JAMAIS ici la clé « secret » ou « service_role ».
const FALLBACK_URL = 'https://htkfalbmmanfcnodpbdb.supabase.co';
const FALLBACK_KEY = 'sb_publishable_3QIPHajtl6Q3R7NQB9VLdg_8G38RUpJ';

export function supabasePublic() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_KEY;
  return createClient(url, key, { auth: { persistSession: false } });
}
