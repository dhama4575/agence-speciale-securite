'use client';
import { useState } from 'react';
import { supabasePublic } from '@/lib/supabase';

const field = 'mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-3 text-base focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';
const label = 'block text-sm font-semibold text-navy';

export default function AdRequestForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('website')) { setState('done'); return; } // anti-spam
    setState('sending');
    const { error } = await supabasePublic().rpc('submit_ad_request', {
      p_company_name: f.get('company'), p_contact_name: f.get('contact'),
      p_phone: f.get('phone'), p_email: f.get('email'), p_message: f.get('message'),
    });
    setState(error ? 'error' : 'done');
  }

  if (state === 'done') {
    return <p className="rounded-md bg-green-50 p-4 text-green-800">Merci ! Votre demande a bien été envoyée. L’agence l’examinera et vous contactera.</p>;
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className={label}>Nom de votre entreprise *<input required name="company" minLength={2} className={field} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Personne à contacter<input name="contact" className={field} /></label>
        <label className={label}>Téléphone *<input required name="phone" type="tel" minLength={6} className={field} /></label>
      </div>
      <label className={label}>E-mail<input name="email" type="email" className={field} /></label>
      <label className={label}>Votre publicité (ce que vous voulez faire connaître)<textarea name="message" rows={4} maxLength={3000} className={field} /></label>
      {state === 'error' && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">La demande n’a pas pu être envoyée. Écrivez-nous sur WhatsApp.</p>}
      <button type="submit" disabled={state === 'sending'} className="btn btn-gold disabled:opacity-60">{state === 'sending' ? 'Envoi…' : 'ENVOYER MA DEMANDE'}</button>
    </form>
  );
}
