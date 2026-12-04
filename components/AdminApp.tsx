'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from 'react';
import { browserDb, toEmbed } from '@/lib/browserClient';

const db = (): any => browserDb();

const inp = 'mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-3 text-base focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';
const lab = 'block text-sm font-semibold text-navy';
const STATUS: Record<string, string> = {
  nouvelle_demande: 'Nouvelle demande', en_cours: 'En cours de traitement', client_contacte: 'Client contacté',
  acceptee: 'Acceptée', refusee: 'Refusée', terminee: 'Terminée',
};

type Field = { key: string; label: string; type?: 'text' | 'textarea' | 'bool' | 'image' | 'file' | 'lines' | 'number' | 'date' | 'select'; options?: string[]; required?: boolean; help?: string };

async function upload(file: File, folder: string) {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await db().storage.from('media').upload(path, file, { cacheControl: '31536000' });
  if (error) throw error;
  return db().storage.from('media').getPublicUrl(path).data.publicUrl as string;
}
const slugify = (s: string) => (s || 'article').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const waNumber = (p: string) => { let d = (p || '').replace(/\D/g, '').replace(/^00/, ''); if (!d.startsWith('241')) d = '241' + d.replace(/^0/, ''); return d; };

function Preview({ url }: { url?: string | null }) {
  if (!url) return null;
  const yt = toEmbed(url);
  if (yt) return <iframe src={yt} title="Vidéo" className="mt-2 aspect-video w-full rounded" allowFullScreen />;
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) return <video src={url} controls preload="metadata" className="mt-2 max-h-64 w-full rounded" />;
  if (/\.(jpe?g|png|webp|gif|svg)(\?|$)/i.test(url)) return <img src={url} alt="" className="mt-2 h-32 rounded object-cover" />;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 block text-sm underline">Ouvrir le lien</a>;
}

function FieldInput({ f, value, onChange, folder }: { f: Field; value: any; onChange: (v: any) => void; folder: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true); setErr('');
    try { onChange(await upload(file, folder)); } catch (x: any) { setErr(x?.message || 'Échec de l’envoi du fichier'); }
    setBusy(false);
  }
  if (f.type === 'bool') return (
    <label className="flex items-center gap-3 py-2 text-sm font-semibold text-navy">
      <input type="checkbox" className="h-6 w-6" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{f.label}
    </label>);
  return (
    <div>
      <label className={lab}>{f.label}{f.required && ' *'}</label>
      {f.type === 'textarea' && <textarea rows={5} className={inp} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {f.type === 'lines' && <textarea rows={4} className={inp} placeholder="Une ligne par élément" value={(value ?? []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} />}
      {f.type === 'select' && <select className={inp} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{f.options!.map((o) => <option key={o} value={o}>{o}</option>)}</select>}
      {(f.type === 'number') && <input type="number" className={inp} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {(f.type === 'date') && <input type="date" className={inp} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {(!f.type || f.type === 'text') && <input className={inp} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
      {(f.type === 'image' || f.type === 'file') && (
        <div className="mt-1">
          {f.type === 'file' && <input className={inp} placeholder="Lien (ex. YouTube) ou envoyez un fichier ci-dessous" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
          <Preview url={value} />
          <input type="file" accept={f.type === 'image' ? 'image/*' : 'image/*,video/*'} onChange={onFile} className="mt-2 block w-full text-sm" />
          {busy && <p className="text-xs text-gray-600">Envoi en cours…</p>}
          {err && <p className="text-xs text-red-600">{err}</p>}
          {value && <button type="button" className="mt-1 text-xs text-red-600 underline" onClick={() => onChange(null)}>Retirer</button>}
        </div>)}
      {f.help && <p className="mt-1 text-xs text-gray-500">{f.help}</p>}
    </div>);
}

function Manager({ table, pk = 'id', fields, order = 'created_at', asc = false, titleKey = 'title', canAdd = true, canDelete = true, defaults = {}, slugFrom, slugSuffix, hideKey }: any) {
  const [rows, setRows] = useState<any[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<any>({});
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await db().from(table).select('*').order(order, { ascending: asc });
    if (error) setMsg(error.message); else setRows(data ?? []);
  }, [table, order, asc]);
  useEffect(() => { load(); }, [load]);

  const edit = (r: any) => { setOpen(String(r[pk])); setDraft({ ...r }); setMsg(''); };
  const create = () => { setOpen('__new'); setDraft({ ...defaults }); setMsg(''); };

  async function save() {
    for (const f of fields as Field[]) if (f.required && !String(draft[f.key] ?? '').trim()) { setMsg(`Le champ « ${f.label} » est obligatoire.`); return; }
    setMsg('Enregistrement…');
    const d: any = { ...draft };
    (fields as Field[]).forEach((f) => {
      if (f.type === 'number') d[f.key] = d[f.key] === '' || d[f.key] == null ? null : Number(d[f.key]);
      if (f.type === 'date' && !d[f.key]) d[f.key] = null;
      if (f.type === 'lines') d[f.key] = (d[f.key] ?? []).map((x: string) => x.trim()).filter(Boolean);
    });
    if (slugFrom && !d.slug) d.slug = slugify(d[slugFrom]) + (slugSuffix ? '-' + Date.now().toString(36) : '');
    if (table === 'news_posts' && d.is_published && !d.published_at) d.published_at = new Date().toISOString();
    const isNew = open === '__new';
    delete d.created_at; delete d.updated_at; if (pk === 'id') delete d.id;
    const q = isNew ? db().from(table).insert(d) : db().from(table).update(d).eq(pk, draft[pk]);
    const { error } = await q;
    if (error) { setMsg('Erreur : ' + error.message); return; }
    setMsg('Enregistré ✔'); setOpen(null); load();
  }
  async function remove() {
    if (!confirm('Supprimer définitivement cet élément ?')) return;
    const { error } = await db().from(table).delete().eq(pk, draft[pk]);
    if (error) { setMsg('Erreur : ' + error.message); return; }
    setOpen(null); load();
  }

  return (
    <div className="space-y-3">
      {canAdd && <button className="btn btn-gold" onClick={create}>+ Ajouter</button>}
      {msg && open === null && <p className="text-sm text-gray-700">{msg}</p>}
      {open === '__new' && Form()}
      {rows.map((r) => (
        <div key={r[pk]} className="rounded-lg border bg-white shadow-sm">
          <button className="flex w-full items-center justify-between gap-3 p-4 text-left" onClick={() => (open === String(r[pk]) ? setOpen(null) : edit(r))}>
            <span className="font-semibold text-navy">{r[titleKey] || r.name || r.slug || '(sans titre)'}</span>
            {hideKey && r[hideKey] === false && <span className="rounded bg-gray-200 px-2 py-1 text-xs">masqué</span>}
            {table === 'contact_messages' && !r.is_read && <span className="rounded bg-gold px-2 py-1 text-xs">nouveau</span>}
          </button>
          {open === String(r[pk]) && <div className="border-t p-4">{Form()}</div>}
        </div>))}
    </div>);

  function Form() {
    return (
      <div className="space-y-4 rounded-lg border-2 border-gold/40 bg-white p-4">
        {(fields as Field[]).map((f) => <FieldInput key={f.key} f={f} folder={table} value={draft[f.key]} onChange={(v) => setDraft((p: any) => ({ ...p, [f.key]: v }))} />)}
        {msg && <p className="text-sm text-red-600">{msg}</p>}
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-navy" onClick={save}>Enregistrer</button>
          <button className="btn border border-gray-300" onClick={() => setOpen(null)}>Fermer</button>
          {canDelete && open !== '__new' && <button className="btn bg-red-600 text-white" onClick={remove}>Supprimer</button>}
        </div>
      </div>);
  }
}

function SingleEditor({ table, fields }: { table: string; fields: Field[] }) {
  const [d, setD] = useState<any>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { db().from(table).select('*').eq('id', 1).maybeSingle().then(({ data }: any) => setD(data ?? {})); }, [table]);
  async function save() {
    setMsg('Enregistrement…');
    const p: any = { ...d }; delete p.updated_at;
    fields.forEach((f) => { if (f.type === 'lines') p[f.key] = (p[f.key] ?? []).map((x: string) => x.trim()).filter(Boolean); });
    const { error } = await db().from(table).update(p).eq('id', 1);
    setMsg(error ? 'Erreur : ' + error.message : 'Enregistré ✔');
  }
  if (!d) return <p>Chargement…</p>;
  return (
    <div className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
      {fields.map((f) => <FieldInput key={f.key} f={f} folder={table} value={d[f.key]} onChange={(v) => setD((p: any) => ({ ...p, [f.key]: v }))} />)}
      <button className="btn btn-navy" onClick={save}>Enregistrer</button>{msg && <p className="text-sm">{msg}</p>}
    </div>);
}

function Settings() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  useEffect(() => { db().from('site_settings').select('*').order('key').then(({ data }: any) => setRows(data ?? [])); }, []);
  async function save() {
    setMsg('Enregistrement…');
    const { error } = await db().from('site_settings').upsert(rows.map((r) => ({ key: r.key, label: r.label, value: r.value })));
    setMsg(error ? 'Erreur : ' + error.message : 'Enregistré ✔');
  }
  return (
    <div className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
      {rows.map((r, i) => {
        const set = (v: any) => setRows((p) => p.map((x, j) => (j === i ? { ...x, value: v } : x)));
        if (r.key.endsWith('_image')) return <FieldInput key={r.key} f={{ key: r.key, label: r.label || r.key, type: 'image', help: 'Laissez vide pour garder la photo d’origine.' }} folder="site" value={r.value} onChange={(v) => set(v ?? '')} />;
        if (r.key.endsWith('_text')) return <div key={r.key}><label className={lab}>{r.label || r.key}</label><textarea rows={4} className={inp} value={r.value ?? ''} onChange={(e) => set(e.target.value)} /></div>;
        return <div key={r.key}><label className={lab}>{r.label || r.key}</label><input className={inp} value={r.value ?? ''} onChange={(e) => set(e.target.value)} /></div>;
      })}
      <button className="btn btn-navy" onClick={save}>Enregistrer</button>{msg && <p className="text-sm">{msg}</p>}
    </div>);
}

function Quotes() {
  const [rows, setRows] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => { const { data } = await db().from('quote_requests').select('*').order('created_at', { ascending: false }); setRows(data ?? []); }, []);
  useEffect(() => { load(); }, [load]);
  async function save(r: any) {
    const { error } = await db().from('quote_requests').update({ status: r.status, admin_notes: r.admin_notes }).eq('id', r.id);
    setMsg(error ? 'Erreur : ' + error.message : 'Enregistré ✔'); load();
  }
  async function removeQuote(id: string) {
    if (!confirm('Supprimer définitivement cette demande ?')) return;
    const { error } = await db().from('quote_requests').delete().eq('id', id);
    setMsg(error ? 'Erreur : ' + error.message : 'Demande supprimée.'); setOpen(null); load();
  }
  const shown = rows.filter((r) => !filter || r.status === filter);
  return (
    <div className="space-y-3">
      <select className={inp} value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">Toutes les demandes ({rows.length})</option>
        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {msg && <p className="text-sm">{msg}</p>}
      {shown.map((r) => (
        <div key={r.id} className="rounded-lg border bg-white shadow-sm">
          <button className="w-full p-4 text-left" onClick={() => setOpen(open === r.id ? null : r.id)}>
            <p className="font-semibold text-navy">{r.reference} · {r.first_name} {r.last_name}</p>
            <p className="text-sm text-gray-600">{r.service_slug} · {STATUS[r.status]} · {new Date(r.created_at).toLocaleDateString('fr-FR')}</p>
          </button>
          {open === r.id && (
            <div className="space-y-3 border-t p-4 text-sm">
              <p>Téléphone : <a className="underline" href={`tel:${r.phone}`}>{r.phone}</a></p>
              {r.email && <p>E-mail : {r.email}</p>}
              <p>Lieu : {r.site_address}</p>
              <p>Durée : {r.duration} · Début : {r.start_date || '—'} · Agents : {r.agents_count ?? '—'}</p>
              {r.description && <p className="whitespace-pre-line">Besoin : {r.description}</p>}
              <a className="btn btn-wa !py-2" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(`Bonjour ${r.first_name}, ici AGENCE SPÉCIALE SÉCURITÉ au sujet de votre demande ${r.reference}.`)}`}>Écrire au client sur WhatsApp</a>
              <label className={lab}>Statut
                <select className={inp} value={r.status} onChange={(e) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, status: e.target.value } : x)))}>
                  {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></label>
              <label className={lab}>Notes internes
                <textarea className={inp} rows={3} value={r.admin_notes ?? ''} onChange={(e) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, admin_notes: e.target.value } : x)))} /></label>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-navy" onClick={() => save(r)}>Enregistrer</button>
                <button className="btn bg-red-600 text-white" onClick={() => removeQuote(r.id)}>Supprimer</button>
              </div>
            </div>)}
        </div>))}
    </div>);
}

function Dashboard() {
  const [s, setS] = useState<any>(null);
  const [q, setQ] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    db().from('admin_stats').select('*').maybeSingle().then(({ data }: any) => setS(data));
    db().from('quote_requests').select('reference,first_name,last_name,service_slug,status,created_at').order('created_at', { ascending: false }).limit(200).then(({ data }: any) => setQ(data ?? []));
    db().from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false).then(({ count }: any) => setUnread(count ?? 0));
  }, []);
  const top: Record<string, number> = {}; q.forEach((r) => { top[r.service_slug] = (top[r.service_slug] || 0) + 1; });
  const Card = ({ t, v }: { t: string; v: any }) => <div className="rounded-lg border-t-4 border-gold bg-white p-4 shadow-sm"><p className="text-2xl font-bold text-navy">{v ?? '…'}</p><p className="text-xs text-gray-600">{t}</p></div>;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <Card t="Demandes" v={s?.total_requests} /><Card t="En attente" v={s?.pending_requests} />
        <Card t="Acceptées" v={s?.accepted_requests} /><Card t="Clients" v={s?.clients_count} />
        <Card t="Messages non lus" v={unread} />
      </div>
      <div className="rounded-lg border bg-white p-4 shadow-sm"><h3 className="font-bold text-navy">Services les plus demandés</h3>
        {Object.entries(top).sort((a, b) => b[1] - a[1]).map(([k, v]) => <p key={k} className="mt-1 text-sm">{k} : {v}</p>)}
        {q.length === 0 && <p className="mt-1 text-sm text-gray-600">Aucune demande pour le moment.</p>}</div>
      <div className="rounded-lg border bg-white p-4 shadow-sm"><h3 className="font-bold text-navy">Dernières activités</h3>
        {q.slice(0, 5).map((r) => <p key={r.reference} className="mt-1 text-sm">{r.reference} · {r.first_name} {r.last_name} · {STATUS[r.status]}</p>)}</div>
    </div>);
}

const H = ({ children }: { children: string }) => <h2 className="mb-3 mt-8 text-lg font-bold text-navy">{children}</h2>;

const F = {
  ads: [
    { key: 'company_name', label: 'Nom de l’entreprise', required: true }, { key: 'title', label: 'Titre de la publicité' },
    { key: 'description', label: 'Texte', type: 'textarea' }, { key: 'image_url', label: 'Image', type: 'image' },
    { key: 'link_url', label: 'Lien (https://…)' }, { key: 'phone', label: 'Téléphone WhatsApp (ex. 24177000000)' },
    { key: 'placement', label: 'Où l’afficher', type: 'select', options: ['les_deux', 'accueil', 'partenaires'], help: 'accueil = page d’accueil ; partenaires = page Espace partenaires ; les_deux = les deux.' },
    { key: 'starts_on', label: 'Début (facultatif)', type: 'date' }, { key: 'ends_on', label: 'Fin (facultatif)', type: 'date' },
    { key: 'sort_order', label: 'Ordre d’affichage', type: 'number' }, { key: 'is_active', label: 'Affichée sur le site', type: 'bool' },
  ] as Field[],
  adreq: [
    { key: 'company_name', label: 'Entreprise' }, { key: 'contact_name', label: 'Contact' }, { key: 'phone', label: 'Téléphone' },
    { key: 'email', label: 'E-mail' }, { key: 'message', label: 'Message', type: 'textarea' },
    { key: 'status', label: 'Statut', type: 'select', options: ['nouvelle', 'en cours', 'publiée', 'refusée'] },
  ] as Field[],
  services: [
    { key: 'title', label: 'Titre', required: true }, { key: 'slug', label: 'Identifiant (sans espace, ex. agent-simple)', required: true },
    { key: 'short_description', label: 'Courte description', type: 'textarea' }, { key: 'description', label: 'Description détaillée', type: 'textarea' },
    { key: 'intervention_areas', label: 'Domaines d’intervention', type: 'lines' }, { key: 'image_url', label: 'Photographie', type: 'image' },
    { key: 'sort_order', label: 'Ordre d’affichage', type: 'number' }, { key: 'is_active', label: 'Affiché sur le site', type: 'bool' },
  ] as Field[],
  news: [
    { key: 'title', label: 'Titre', required: true }, { key: 'category', label: 'Catégorie (actualité, événement, formation…)' },
    { key: 'excerpt', label: 'Résumé', type: 'textarea' }, { key: 'content', label: 'Texte complet', type: 'textarea' },
    { key: 'cover_url', label: 'Photographie', type: 'image' }, { key: 'video_url', label: 'Vidéo', type: 'file' },
    { key: 'is_published', label: 'Publié sur le site', type: 'bool' },
  ] as Field[],
  media: [
    { key: 'kind', label: 'Type', type: 'select', options: ['photo', 'video'] }, { key: 'title', label: 'Titre' },
    { key: 'category', label: 'Catégorie (équipe, terrain, formation, événement…)' }, { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'url', label: 'Photo ou vidéo', type: 'file', required: true, help: 'Vidéo lourde : utilisez plutôt un lien YouTube.' },
    { key: 'is_public', label: 'Affiché sur le site', type: 'bool' },
  ] as Field[],
  company: [
    { key: 'name', label: 'Nom', required: true }, { key: 'logo_url', label: 'Logo', type: 'image' },
    { key: 'activity_domain', label: 'Domaine d’activité' }, { key: 'description', label: 'Présentation', type: 'textarea' },
    { key: 'website_url', label: 'Site internet (https://…)' }, { key: 'sort_order', label: 'Ordre', type: 'number' },
    { key: 'is_public', label: 'Affichée sur le site', type: 'bool' },
  ] as Field[],
  group: [
    { key: 'title', label: 'Titre de la rubrique' }, { key: 'logo_url', label: 'Logo du groupe (laisser vide = logo BBS fourni)', type: 'image' },
    { key: 'presentation', label: 'Présentation du groupe', type: 'textarea' }, { key: 'vision', label: 'Vision', type: 'textarea' },
  ] as Field[],
  leader: [
    { key: 'full_name', label: 'Nom complet' }, { key: 'functions', label: 'Fonctions', type: 'lines' },
    { key: 'photo_url', label: 'Photographie (vide = photo officielle fournie)', type: 'image' },
    { key: 'professional_profile', label: 'Profil professionnel', type: 'textarea' }, { key: 'management_vision', label: 'Vision du management', type: 'textarea' },
    { key: 'commitment', label: 'Engagement dans le développement des entreprises', type: 'textarea' },
    { key: 'role_in_agency', label: 'Rôle dans la direction de l’agence', type: 'textarea' },
    { key: 'president_message', label: 'Le mot du Président-Directeur Général', type: 'textarea' },
  ] as Field[],
  page: [{ key: 'title', label: 'Titre' }, { key: 'body', label: 'Texte', type: 'textarea' }, { key: 'is_published', label: 'Publiée', type: 'bool' }] as Field[],
  domain: [
    { key: 'title', label: 'Titre', required: true }, { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'image_url', label: 'Image', type: 'image' }, { key: 'sort_order', label: 'Ordre', type: 'number' }, { key: 'is_active', label: 'Affiché', type: 'bool' },
  ] as Field[],
  msg: [
    { key: 'full_name', label: 'Nom' }, { key: 'phone', label: 'Téléphone' }, { key: 'email', label: 'E-mail' },
    { key: 'message', label: 'Message', type: 'textarea' }, { key: 'is_read', label: 'Déjà lu', type: 'bool' },
  ] as Field[],
};

const VIEW: Record<string, string> = { news: '/actualites', media: '/equipe', services: '/services', group: '/bbs-group-holding', content: '/', ads: '/partenaires' };

const TABS: [string, string][] = [
  ['dash', 'Tableau de bord'], ['quotes', 'Demandes'], ['news', 'Actualités'], ['media', 'Photos/Vidéos'],
  ['services', 'Services'], ['ads', 'Publicités'], ['group', 'Groupe BBS'], ['content', 'Textes du site'], ['messages', 'Messages'],
];

export default function AdminApp() {
  const [state, setState] = useState<'loading' | 'login' | 'denied' | 'ok'>('loading');
  const [tab, setTab] = useState('dash');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');

  const check = useCallback(async () => {
    const { data: { session } } = await db().auth.getSession();
    if (!session) { setState('login'); return; }
    const { data } = await db().from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
    setState(data ? 'ok' : 'denied');
  }, []);
  useEffect(() => { check(); }, [check]);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const { error } = await db().auth.signInWithPassword({ email, password: pw });
    if (error) { setErr('E-mail ou mot de passe incorrect.'); return; }
    check();
  }
  async function logout() { await db().auth.signOut(); setState('login'); }

  if (state === 'loading') return <p className="p-8">Chargement…</p>;
  if (state !== 'ok') return (
    <div className="mx-auto max-w-sm px-5 py-16">
      <h1 className="text-2xl font-bold text-navy">Administration</h1>
      {state === 'denied' ? (
        <><p className="mt-4 text-red-700">Ce compte n’a pas le droit d’administrer le site.</p><button className="btn btn-navy mt-4" onClick={logout}>Changer de compte</button></>
      ) : (
        <form onSubmit={login} className="mt-6 space-y-4">
          <label className={lab}>E-mail<input type="email" required autoComplete="username" className={inp} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className={lab}>Mot de passe<input type="password" required autoComplete="current-password" className={inp} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button className="btn btn-gold w-full">Se connecter</button>
        </form>)}
    </div>);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex items-center justify-between gap-3"><h1 className="text-xl font-bold text-navy">Administration</h1><div className="flex items-center gap-4 text-sm"><a className="font-semibold underline" href="/">← Voir le site</a><button className="underline" onClick={logout}>Déconnexion</button></div></div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {TABS.map(([id, l]) => <button key={id} onClick={() => setTab(id)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${tab === id ? 'bg-navy text-white' : 'bg-gray-100 text-navy'}`}>{l}</button>)}
      </div>
      {VIEW[tab] && <a href={VIEW[tab]} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-navy underline">Voir cette partie sur le site →</a>}
      <div className="mt-4">
        {tab === 'dash' && <Dashboard />}
        {tab === 'quotes' && <Quotes />}
        {tab === 'news' && <Manager table="news_posts" fields={F.news} hideKey="is_published" slugFrom="title" slugSuffix defaults={{ is_published: false }} />}
        {tab === 'media' && <Manager table="media_items" fields={F.media} hideKey="is_public" defaults={{ kind: 'photo', is_public: true }} />}
        {tab === 'services' && <Manager table="services" fields={F.services} order="sort_order" asc hideKey="is_active" slugFrom="title" defaults={{ is_active: true, sort_order: 0, intervention_areas: [] }} />}
        {tab === 'group' && (<><H>Présentation du groupe</H><SingleEditor table="group_info" fields={F.group} /><H>Les entreprises du groupe</H>
          <Manager table="group_companies" fields={F.company} order="sort_order" asc titleKey="name" hideKey="is_public" defaults={{ is_public: true, sort_order: 99 }} /></>)}
        {tab === 'content' && (<><H>Coordonnées, slogan, WhatsApp, adresse</H><Settings />
          <H>Le dirigeant</H><SingleEditor table="leader_profile" fields={F.leader} />
          <H>Pages (À propos, mentions légales…)</H><Manager table="page_contents" pk="slug" fields={F.page} order="slug" asc canAdd={false} canDelete={false} />
          <H>Domaines d’intervention</H><Manager table="intervention_domains" fields={F.domain} order="sort_order" asc hideKey="is_active" defaults={{ is_active: true, sort_order: 99 }} /></>)}
        {tab === 'ads' && (<><H>Publicités affichées sur le site</H>
          <Manager table="partner_ads" fields={F.ads} order="sort_order" asc titleKey="company_name" hideKey="is_active" defaults={{ placement: 'les_deux', is_active: true, sort_order: 0 }} />
          <H>Demandes de publicité reçues</H>
          <Manager table="ad_requests" fields={F.adreq} titleKey="company_name" canAdd={false} /></>)}
        {tab === 'messages' && <Manager table="contact_messages" fields={F.msg} titleKey="full_name" canAdd={false} />}
      </div>
    </div>);
}
