import { supabasePublic } from './supabase';

export type Service = { slug: string; title: string; short_description: string | null; image_url: string | null };
export type Leader = { full_name: string; functions: string[]; photo_url: string | null; president_message: string | null };

const DEFAULTS: Record<string, string> = {
  company_name: 'AGENCE SPÉCIALE SÉCURITÉ',
  slogan: 'Votre sécurité, notre priorité.',
  group_mention: 'AGENCE SPÉCIALE SÉCURITÉ, une entreprise du groupe BBS GROUP HOLDING.',
  address: 'BP : 18 119 Libreville, Gabon. Oloumi – Lalala à droite.',
  whatsapp_1: '24177534015',
  whatsapp_2: '24166640143',
  whatsapp_default_message:
    'Bonjour AGENCE SPÉCIALE SÉCURITÉ. Je visite votre site internet et je souhaite obtenir des renseignements concernant vos prestations.',
};

export async function getSettings(): Promise<Record<string, string>> {
  const db = supabasePublic();
  if (!db) return DEFAULTS;
  const { data } = await db.from('site_settings').select('key,value');
  const out = { ...DEFAULTS };
  data?.forEach((r) => { if (r.value) out[r.key] = r.value; });
  return out;
}

export async function getServices(): Promise<Service[]> {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('services').select('slug,title,short_description,image_url')
    .eq('is_active', true).order('sort_order');
  return data ?? [];
}

export async function getLeader(): Promise<Leader | null> {
  const db = supabasePublic();
  if (!db) return null;
  const { data } = await db.from('leader_profile').select('full_name,functions,photo_url,president_message').eq('id', 1).maybeSingle();
  return data;
}

export function waLink(number: string, message: string) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}
export function formatPhone(n: string) {
  const d = n.replace(/\D/g, '');
  return d.startsWith('241') ? `+241 ${d.slice(3)}` : `+${d}`;
}
