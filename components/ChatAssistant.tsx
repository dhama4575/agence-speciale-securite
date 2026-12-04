'use client';
import { useEffect, useRef, useState } from 'react';

type Svc = { slug: string; title: string; short_description: string | null };
type Msg = { role: 'user' | 'assistant'; content: string; link?: [string, string] };
type Props = { waLink: string; numbers: string[]; address: string; services: Svc[] };

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://htkfalbmmanfcnodpbdb.supabase.co';
const KEY_ = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_3QIPHajtl6Q3R7NQB9VLdg_8G38RUpJ';
const HELLO: Msg = { role: 'assistant', content: 'Bonjour ! Je suis l’assistant virtuel d’AGENCE SPÉCIALE SÉCURITÉ. Touchez un sujet ou écrivez votre question.' };
const IDEAS = ['Vos services', 'Demander un devis', 'Adresse', 'Contacter l’équipe'];

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const has = (t: string, words: string[]) => words.some((w) => t.includes(w));
const fmt = (n: string) => { const d = n.replace(/\D/g, ''); return d.startsWith('241') ? `+241 ${d.slice(3)}` : `+${d}`; };

// Réponses fiables, sans intelligence artificielle : uniquement vos informations officielles.
function localAnswer(text: string, p: Props): Msg | null {
  const t = norm(text);
  const A = (content: string, link?: [string, string]): Msg => ({ role: 'assistant', content, link });
  const svc = (kw: string[]) => p.services.find((s) => has(norm(s.slug + ' ' + s.title), kw));
  const showSvc = (s?: Svc) => s ? A(`${s.title} : ${s.short_description ?? ''}`, ['Demander un devis pour ce service', `/devis?service=${s.slug}`]) : null;

  if (has(t, ['urgence', 'danger', 'agress', 'braquage', 'au secours']))
    return A('En cas d’urgence ou de danger, contactez immédiatement les services d’urgence locaux. Vous pouvez aussi écrire à l’équipe sur WhatsApp.', ['Écrire sur WhatsApp', p.waLink]);
  if (has(t, ['cynophile', 'chien'])) return showSvc(svc(['cynophile']));
  if (has(t, ['incendie', 'feu ', 'pompier'])) return showSvc(svc(['incendie']));
  if (has(t, ['rapproch', 'garde du corps', 'escorte', 'bodyguard'])) return showSvc(svc(['rapproch']));
  if (has(t, ['arme', 'armee'])) return showSvc(svc(['arme']));
  if (has(t, ['agent simple', 'gardiennage', 'surveillance', 'gardien'])) return showSvc(svc(['simple']));
  if (has(t, ['service', 'prestation', 'proposez', 'offre', 'que faites', 'quoi'])) {
    const list = p.services.map((s) => `• ${s.title}`).join('\n');
    return A(`Nos services :\n${list}`, ['Voir les services', '/services']);
  }
  if (has(t, ['devis', 'prix', 'tarif', 'cout', 'combien', 'souscri', 'contrat', 'inscri']))
    return A('Les tarifs sont donnés dans le devis. Remplissez le formulaire : vous recevez un numéro de référence, puis l’équipe vous contacte. Une demande n’est pas un contrat : l’entreprise examine chaque dossier avant de confirmer.', ['Demander un devis', '/devis']);
  if (has(t, ['adresse', 'ou etes', 'ou se trouve', 'situe', 'localisation', 'lieu', 'libreville', 'oloumi', 'lalala']))
    return A(`Notre adresse : ${p.address}`, ['Page Contact', '/contact']);
  if (has(t, ['contact', 'telephone', 'numero', 'whatsapp', 'appeler', 'joindre', 'equipe', 'parler']))
    return A(`Vous pouvez nous écrire sur WhatsApp :\n${p.numbers.map(fmt).join('\n')}`, ['Écrire sur WhatsApp', p.waLink]);
  if (has(t, ['bbs', 'groupe', 'holding'])) return A('AGENCE SPÉCIALE SÉCURITÉ est une entreprise du groupe BBS GROUP HOLDING.', ['Découvrir le groupe', '/bbs-group-holding']);
  if (has(t, ['publicite', 'partenaire', 'annonc'])) return A('Les entreprises peuvent proposer leur publicité dans notre espace partenaires. Chaque demande est examinée avant publication.', ['Espace partenaires', '/partenaires']);
  if (has(t, ['horaire', 'ouvert', 'disponib', 'delai', 'rapidement'])) return A('Je n’ai pas cette information. Pour les horaires et les délais, écrivez directement à l’équipe sur WhatsApp.', ['Écrire sur WhatsApp', p.waLink]);
  if (has(t, ['merci'])) return A('Avec plaisir ! N’hésitez pas si vous avez une autre question.');
  if (/^(bonjour|bonsoir|salut|coucou|hello|allo)\b/.test(t)) return A('Bonjour ! Comment puis-je vous aider ?');
  return null;
}

export default function ChatAssistant(props: Props) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, open]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    if (/^contacter/i.test(t)) text = 'contact';
    const next: Msg[] = [...msgs, { role: 'user', content: t }];
    setMsgs(next); setInput('');
    const local = localAnswer(text, props);
    if (local) { setMsgs([...next, local]); return; }
    // Pas de réponse prête : on essaie l'assistant intelligent (s'il est activé), sinon WhatsApp.
    setBusy(true);
    const wa: [string, string] = ['Écrire sur WhatsApp', props.waLink];
    try {
      const r = await fetch(`${URL_}/functions/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY_}`, apikey: KEY_ },
        body: JSON.stringify({ messages: next.slice(1).map(({ role, content }) => ({ role, content })) }),
      });
      const d = await r.json();
      const ok = r.ok && d.reply && !/ne peux pas r[ée]pondre/i.test(d.reply);
      setMsgs([...next, ok ? { role: 'assistant', content: d.reply, link: wa } : { role: 'assistant', content: 'Je n’ai pas cette information. Pour cette question, écrivez directement à l’équipe sur WhatsApp.', link: wa }]);
    } catch {
      setMsgs([...next, { role: 'assistant', content: 'Je n’ai pas cette information. Pour cette question, écrivez directement à l’équipe sur WhatsApp.', link: wa }]);
    }
    setBusy(false);
  }

  return (
    <>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="btn btn-navy fixed bottom-4 left-4 z-50 rounded-full !px-5 shadow-lg" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
          💬 Assistant
        </button>
      )}
      {open && (
        <div className="fixed inset-x-3 bottom-3 z-50 flex max-h-[75vh] flex-col overflow-hidden rounded-lg bg-white shadow-2xl sm:right-auto sm:w-96" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div><p className="text-sm font-bold">Assistant virtuel</p><p className="text-[11px] text-white/70">Agence Spéciale Sécurité · réponses automatiques</p></div>
            <button type="button" onClick={() => setOpen(false)} className="rounded px-2 py-1 text-sm hover:bg-white/10" aria-label="Fermer">✕</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[88%] ${m.role === 'user' ? 'ml-auto' : ''}`}>
                <p className={`whitespace-pre-line rounded-lg px-3 py-2 text-sm ${m.role === 'user' ? 'bg-gold text-navy-deep' : 'bg-gray-100 text-gray-800'}`}>{m.content}</p>
                {m.link && (
                  <a href={m.link[1]} {...(m.link[1].startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="btn btn-navy mt-2 !py-2 text-xs">{m.link[0]}</a>
                )}
              </div>
            ))}
            {busy && <p className="w-16 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-500">…</p>}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {IDEAS.map((q) => <button key={q} type="button" onClick={() => send(q)} className="rounded-full border border-navy/30 px-3 py-1 text-xs text-navy">{q}</button>)}
              </div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t p-3">
            <div className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Votre question…" className="w-full rounded-md border border-gray-300 px-3 py-2 text-base focus:border-gold focus:outline-none" />
              <button type="submit" disabled={busy} className="btn btn-gold !px-4 !py-2 disabled:opacity-60">Envoyer</button>
            </div>
            <a href={props.waLink} target="_blank" rel="noopener noreferrer" className="mt-2 block text-center text-xs font-semibold text-[#188a45] underline">Parler à l’équipe sur WhatsApp</a>
          </form>
        </div>
      )}
    </>
  );
}
