'use client';
import { useState } from 'react';
import { supabasePublic } from '@/lib/supabase';
import { waLink } from '@/lib/data';

type Opt = { slug: string; title: string };
const field = 'mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-3 text-base focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';
const label = 'block text-sm font-semibold text-navy';
const FALLBACK: Opt[] = [
  { slug: 'agent-simple', title: 'Agent de sécurité simple' }, { slug: 'agent-arme', title: 'Agent de sécurité armé' },
  { slug: 'agent-cynophile', title: 'Agent cynophile' }, { slug: 'securite-incendie', title: 'Sécurité incendie' },
  { slug: 'garde-rapprochee', title: 'Garde rapprochée' },
];
const DURATIONS = ['1 mois', '3 mois', '6 mois', '12 mois', 'Autre durée'];

export function QuoteForm({ services, defaultService, whatsapp }: { services: Opt[]; defaultService?: string; whatsapp: string }) {
  const options = services.length ? services : FALLBACK;
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [ref, setRef] = useState('');
  const [err, setErr] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('website')) { setRef('ASS-0000'); setState('done'); return; } // anti-spam
    const db = supabasePublic();
    if (!db) { setErr('Service momentanément indisponible. Contactez-nous sur WhatsApp.'); setState('error'); return; }
    setState('sending'); setErr('');
    const agents = String(f.get('agents') || '');
    const { data, error } = await db.rpc('submit_quote', {
      p_last_name: f.get('last_name'), p_first_name: f.get('first_name'), p_phone: f.get('phone'),
      p_email: f.get('email'), p_site_address: f.get('address'), p_service_slug: f.get('service'),
      p_duration: f.get('duration'), p_start_date: f.get('start_date') || null,
      p_agents_count: agents ? Number(agents) : null, p_description: f.get('description'),
    });
    if (error || !data) { setErr('Votre demande n’a pas pu être envoyée. Vérifiez les champs ou contactez-nous sur WhatsApp.'); setState('error'); return; }
    setRef(String(data)); setState('done');
  }

  if (state === 'done') {
    return (
      <div className="rounded-lg border-t-4 border-gold bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-navy">Demande enregistrée</h2>
        <p className="mt-3">Votre numéro de référence : <strong className="text-navy">{ref}</strong></p>
        <p className="mt-3 text-sm text-gray-700">Votre demande ne constitue pas un contrat. Notre équipe va l’examiner avant toute confirmation.</p>
        <a className="btn btn-wa mt-5" target="_blank" rel="noopener noreferrer"
           href={waLink(whatsapp, `Bonjour AGENCE SPÉCIALE SÉCURITÉ. Je viens d’envoyer une demande de devis sur votre site. Référence : ${ref}.`)}>
          Continuer sur WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-bold text-navy">Informations du client</legend>
        <label className={label}>Nom<input required name="last_name" minLength={2} className={field} /></label>
        <label className={label}>Prénom<input required name="first_name" minLength={2} className={field} /></label>
        <label className={label}>Téléphone<input required name="phone" type="tel" minLength={6} className={field} /></label>
        <label className={label}>Adresse e-mail<input name="email" type="email" className={field} /></label>
        <label className={`${label} sm:col-span-2`}>Adresse du lieu à sécuriser<input required name="address" minLength={3} className={field} /></label>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-bold text-navy">Service souhaité et durée</legend>
        <label className={label}>Service
          <select required name="service" defaultValue={defaultService ?? ''} className={field}>
            <option value="" disabled>Choisir…</option>
            {options.map((o) => <option key={o.slug} value={o.slug}>{o.title}</option>)}
          </select>
        </label>
        <label className={label}>Durée
          <select required name="duration" defaultValue="" className={field}>
            <option value="" disabled>Choisir…</option>
            {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-bold text-navy">Informations complémentaires</legend>
        <label className={label}>Date de démarrage souhaitée<input name="start_date" type="date" className={field} /></label>
        <label className={label}>Nombre d’agents souhaité<input name="agents" type="number" min={1} max={1000} className={field} /></label>
        <label className={`${label} sm:col-span-2`}>Description du besoin<textarea name="description" rows={4} maxLength={3000} className={field} /></label>
      </fieldset>
      {state === 'error' && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <button type="submit" disabled={state === 'sending'} className="btn btn-gold w-full disabled:opacity-60 sm:w-auto">
        {state === 'sending' ? 'Envoi en cours…' : 'ENVOYER MA DEMANDE'}
      </button>
    </form>
  );
}

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('website')) { setState('done'); return; }
    const db = supabasePublic();
    if (!db) { setState('error'); return; }
    setState('sending');
    const { error } = await db.rpc('submit_contact', {
      p_full_name: f.get('full_name'), p_phone: f.get('phone'), p_email: f.get('email'), p_message: f.get('message'),
    });
    setState(error ? 'error' : 'done');
  }
  if (state === 'done') return <p className="rounded-md bg-green-50 p-4 text-green-800">Merci, votre message a bien été envoyé. Nous vous répondrons rapidement.</p>;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className={label}>Nom complet<input required name="full_name" minLength={2} className={field} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Téléphone<input name="phone" type="tel" className={field} /></label>
        <label className={label}>E-mail<input name="email" type="email" className={field} /></label>
      </div>
      <label className={label}>Message<textarea required name="message" rows={5} minLength={5} maxLength={3000} className={field} /></label>
      {state === 'error' && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">Le message n’a pas pu être envoyé. Écrivez-nous sur WhatsApp.</p>}
      <button type="submit" disabled={state === 'sending'} className="btn btn-navy disabled:opacity-60">{state === 'sending' ? 'Envoi…' : 'Envoyer le message'}</button>
    </form>
  );
}
