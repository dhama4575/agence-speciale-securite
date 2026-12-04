import Link from 'next/link';
import { supabasePublic } from '@/lib/supabase';
import { waLink } from '@/lib/data';
import { PageTitle } from './PagesInfo';
import AdRequestForm from './AdRequestForm';

async function getAds(where: 'accueil' | 'partenaires') {
  const { data } = await supabasePublic().from('partner_ads').select('*')
    .in('placement', [where, 'les_deux']).order('sort_order').order('created_at', { ascending: false });
  return (data ?? []) as any[];
}

function AdCard({ ad }: { ad: any }) {
  const link = typeof ad.link_url === 'string' && ad.link_url.startsWith('http') ? ad.link_url : null;
  return (
    <article className="lift flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm">
      {ad.image_url && <img src={ad.image_url} alt={ad.company_name} loading="lazy" className="h-44 w-full object-cover" />}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">Publicité</p>
        <h3 className="mt-1 font-bold text-navy">{ad.company_name}</h3>
        {ad.title && <p className="mt-1 text-sm font-semibold text-gold">{ad.title}</p>}
        {ad.description && <p className="mt-2 flex-1 whitespace-pre-line text-sm text-gray-700">{ad.description}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {link && <a href={link} target="_blank" rel="noopener noreferrer sponsored" className="btn btn-navy !py-2">Visiter</a>}
          {ad.phone && <a href={waLink(ad.phone.replace(/\D/g, ''), `Bonjour ${ad.company_name}, je vous contacte depuis le site d’AGENCE SPÉCIALE SÉCURITÉ.`)} target="_blank" rel="noopener noreferrer" className="btn btn-wa !py-2">WhatsApp</a>}
        </div>
      </div>
    </article>
  );
}

export async function PartnersPage({ s }: { s: Record<string, string> }) {
  const ads = await getAds('partenaires');
  return (
    <>
      <PageTitle eyebrow="Espace partenaires" title="Entreprises partenaires et publicités" />
      <div className="section">
        {ads.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{ads.map((a) => <AdCard key={a.id} ad={a} />)}</div>
        ) : (
          <p className="text-gray-600">Les publicités de nos partenaires apparaîtront ici.</p>
        )}
        <div className="mt-14 grid gap-8 rounded-lg border-t-4 border-gold bg-gray-50 p-6 md:grid-cols-2">
          <div>
            <h2 className="h2">Votre entreprise ici</h2>
            <p className="mt-3 text-gray-700">Vous souhaitez faire connaître votre entreprise sur le site d’AGENCE SPÉCIALE SÉCURITÉ ? Envoyez-nous votre demande. Chaque publicité est examinée avant d’être publiée.</p>
            <a href={waLink(s.whatsapp_1, 'Bonjour AGENCE SPÉCIALE SÉCURITÉ. Je souhaite publier une publicité pour mon entreprise sur votre site.')} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-5">Nous écrire sur WhatsApp</a>
          </div>
          <AdRequestForm />
        </div>
      </div>
    </>
  );
}

export async function PartnersStrip() {
  const ads = (await getAds('accueil')).slice(0, 3);
  return (
    <section className="bg-gray-50">
      <div className="section">
        <p className="eyebrow">Espace partenaires</p>
        <h2 className="h2">Ils nous font confiance</h2>
        {ads.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-3">{ads.map((a) => <AdCard key={a.id} ad={a} />)}</div>
        ) : (
          <p className="mt-4 max-w-2xl text-gray-700">Une entreprise qui veut se faire connaître ? Cet espace est ouvert aux publicités des entreprises partenaires.</p>
        )}
        <Link href="/partenaires" className="btn btn-navy mt-6">{ads.length > 0 ? 'Voir tous les partenaires' : 'Publier ma publicité'}</Link>
      </div>
    </section>
  );
}
