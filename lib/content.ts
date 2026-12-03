import { supabasePublic } from './supabase';

export type PageBlock = { title: string; body: string | null };

export async function getPages(slugs: string[]): Promise<Record<string, PageBlock>> {
  const out: Record<string, PageBlock> = {};
  const db = supabasePublic();
  if (!db) return out;
  const { data } = await db.from('page_contents').select('slug,title,body').in('slug', slugs).eq('is_published', true);
  data?.forEach((r) => { out[r.slug] = { title: r.title, body: r.body }; });
  return out;
}

export async function getServicesFull() {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('services').select('*').eq('is_active', true).order('sort_order');
  return data ?? [];
}

export async function getDomains() {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('intervention_domains').select('*').eq('is_active', true).order('sort_order');
  return data ?? [];
}

export async function getLeaderFull() {
  const db = supabasePublic();
  if (!db) return null;
  const { data } = await db.from('leader_profile').select('*').eq('id', 1).maybeSingle();
  return data;
}

export async function getGroup() {
  const db = supabasePublic();
  if (!db) return { info: null, companies: [] as any[] };
  const [info, companies] = await Promise.all([
    db.from('group_info').select('*').eq('id', 1).maybeSingle(),
    db.from('group_companies').select('*').eq('is_public', true).order('sort_order'),
  ]);
  return { info: info.data, companies: companies.data ?? [] };
}

export async function getMedia() {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('media_items').select('*').eq('is_public', true).order('created_at', { ascending: false });
  return data ?? [];
}

export async function getNews() {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('news_posts').select('*').eq('is_published', true).order('published_at', { ascending: false });
  return data ?? [];
}
