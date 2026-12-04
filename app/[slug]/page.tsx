import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSettings, formatPhone, waLink } from '@/lib/data';
import { getServicesFull } from '@/lib/content';
import { About, Domaines, Leadership, Legal, LEGAL_SLUGS, PageTitle, Services } from '@/components/PagesInfo';
import { Actualites, Bbs, Equipe } from '@/components/PagesGroup';
import { ContactForm, QuoteForm } from '@/components/Forms';
import { PartnersPage } from '@/components/Partners';

export const revalidate = 60;

const TITLES: Record<string, string> = {
  'a-propos': 'À propos', services: 'Nos services', domaines: 'Domaines d’intervention',
  leadership: 'Le leadership et la vision', 'bbs-group-holding': 'Découvrez BBS GROUP HOLDING',
  equipe: 'Notre équipe', partenaires: 'Espace partenaires', actualites: 'Actualités et vie de l’agence', contact: 'Contact',
  devis: 'Demande de devis', 'mentions-legales': 'Mentions légales',
  'conditions-generales': 'Conditions générales de service', confidentialite: 'Politique de confidentialité',
  'conditions-souscription': 'Conditions de souscription',
};

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = TITLES[params.slug];
  return t ? { title: t } : {};
}

export default async function Page({ params, searchParams }: { params: { slug: string }; searchParams: { service?: string } }) {
  const { slug } = params;
  const s = await getSettings();
  switch (slug) {
    case 'a-propos': return <About />;
    case 'services': return <Services s={s} />;
    case 'domaines': return <Domaines />;
    case 'leadership': return <Leadership />;
    case 'bbs-group-holding': return <Bbs />;
    case 'equipe': return <Equipe />;
    case 'partenaires': return <PartnersPage s={s} />;
    case 'actualites': return <Actualites />;
    case 'devis': {
      const services = await getServicesFull();
      return (
        <>
          <PageTitle eyebrow="Devis et souscription" title="Besoin d’une solution de sécurité ?" />
          <div className="section max-w-3xl">
            <QuoteForm services={services.map((x: any) => ({ slug: x.slug, title: x.title }))} defaultService={searchParams.service} whatsapp={s.whatsapp_1} />
          </div>
        </>
      );
    }
    case 'contact': {
      const map = s.map_embed_url;
      return (
        <>
          <PageTitle eyebrow="Contact" title="Contactez AGENCE SPÉCIALE SÉCURITÉ" />
          <div className="section grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="h2">Nos coordonnées</h2>
              <p className="mt-3 text-gray-700">{s.address}</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row md:flex-col">
                {[s.whatsapp_1, s.whatsapp_2].map((n) => (
                  <a key={n} href={waLink(n, s.whatsapp_default_message)} target="_blank" rel="noopener noreferrer" className="btn btn-wa">WhatsApp {formatPhone(n)}</a>
                ))}
              </div>
              {map && map.startsWith('https://') && (
                <iframe src={map} title="Localisation" loading="lazy" className="mt-6 h-64 w-full rounded-md border" />
              )}
            </div>
            <div><h2 className="h2 mb-4">Écrivez-nous</h2><ContactForm /></div>
          </div>
        </>
      );
    }
    default:
      if (LEGAL_SLUGS.includes(slug)) return <Legal slug={slug} />;
      notFound();
  }
}
