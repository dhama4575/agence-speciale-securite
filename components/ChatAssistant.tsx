'use client';
import { useEffect, useRef, useState } from 'react';

type Msg = { role: 'user' | 'assistant'; content: string };

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://htkfalbmmanfcnodpbdb.supabase.co';
const KEY_ = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_3QIPHajtl6Q3R7NQB9VLdg_8G38RUpJ';
const HELLO: Msg = { role: 'assistant', content: 'Bonjour ! Je suis l’assistant virtuel d’AGENCE SPÉCIALE SÉCURITÉ. Comment puis-je vous aider ?' };
const IDEAS = ['Vos services', 'Demander un devis', 'Où êtes-vous ?'];

export default function ChatAssistant({ waLink }: { waLink: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, open]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    const next: Msg[] = [...msgs, { role: 'user', content: t }];
    setMsgs(next); setInput(''); setBusy(true);
    try {
      const r = await fetch(`${URL_}/functions/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY_}`, apikey: KEY_ },
        body: JSON.stringify({ messages: next.slice(1) }),
      });
      const d = await r.json();
      setMsgs([...next, { role: 'assistant', content: d.reply || 'Écrivez-nous sur WhatsApp.' }]);
    } catch {
      setMsgs([...next, { role: 'assistant', content: 'Je ne peux pas répondre pour l’instant. Écrivez-nous sur WhatsApp.' }]);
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
            <div><p className="text-sm font-bold">Assistant virtuel</p><p className="text-[11px] text-white/70">Agence Spéciale Sécurité · intelligence artificielle</p></div>
            <button type="button" onClick={() => setOpen(false)} className="rounded px-2 py-1 text-sm hover:bg-white/10" aria-label="Fermer">✕</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <p key={i} className={`max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-sm ${m.role === 'user' ? 'ml-auto bg-gold text-navy-deep' : 'bg-gray-100 text-gray-800'}`}>{m.content}</p>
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
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="mt-2 block text-center text-xs font-semibold text-[#188a45] underline">Parler à l’équipe sur WhatsApp</a>
          </form>
        </div>
      )}
    </>
  );
}
