import { createClient } from '@supabase/supabase-js';

// Adresse + clé PUBLIQUE (sécurité assurée par les règles RLS de Supabase).
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://htkfalbmmanfcnodpbdb.supabase.co';
const KEY_ = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_3QIPHajtl6Q3R7NQB9VLdg_8G38RUpJ';

let client: any = null;
// Un seul client partagé (garde la connexion administrateur sur tout le site).
export function browserDb(): any {
  return (client ??= createClient(URL_, KEY_, { auth: { persistSession: true, autoRefreshToken: true } }));
}

// Transforme un lien YouTube en lien « intégré » pour afficher la vidéo dans la page.
export function toEmbed(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}
