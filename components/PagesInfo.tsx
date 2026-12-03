import Link from 'next/link';
import { getDomains, getLeaderFull, getPages, getServicesFull } from '@/lib/content';
import { waLink } from '@/lib/data';

export function PageTitle({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <section className="bg-navy-deep text-white">
      <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">{title}</h1>
      </div>
    </section>
  );
}

const Text = ({ children }: { children: string }) => <p className="mt-3 whitespace-pre-line text-gray-700">{children}</p>;

export async function About() {
  const keys = ['about', 'history', 'mission', 'vision', 'values', 'commitments', 'approach'];
  const p = await getPages(keys);
  return (
    <>
      <PageTitle eyebrow="À propos" title="Qui sommes-nous ?" />
      <div className="section max-w-3xl space-y-10">
        {keys.map((k) => p[k]?.body ? (
          <section key={k}>
            {k !== 'about' && <h2 className="h2">{p[k].title}</h2>}
            <Text>{p[k].body as string}</Text>
          </section>
        ) : null)}
      </div>
    </>
  );
}

export async function Services({ s }: { s: Record<string, string> }) {
  const services = await getServicesFull();
  return (
    <>
      <PageTitle eyebrow="Nos services" title="Prestations de sécurité" />
      <div className="section space-y-8">
        {services.map((sv: any) => (
          <article id={sv.slug} key={sv.slug} className="grid gap-5 rounded-lg border-t-4 border-gold bg-white p-6 shadow-sm md:grid-cols-[260px_1fr]">
            {sv.image_url && <img src={sv.image_url} alt={sv.title} className="h-48 w-full rounded-md object-cover md:h-full" />}
            <div className={sv.image_url ? '' : 'md:col-span-2'}>
              <h2 className="text-xl font-bold text-navy">{sv.title}</h2>
              <p className="mt-2 text-gray-700">{sv.short_description}</p>
              <details className="mt-3">
                <summary className="btn btn-navy inline-flex cursor-pointer list-none !py-2">En savoir plus</summary>
                {sv.description && <p className="mt-3 whitespace-pre-line text-gray-700">{sv.description}</p>}
                {sv.intervention_areas?.length > 0 && (
                  <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
                    {sv.intervention_areas.map((a: string) => <li key={a}>{a}</li>)}
                  </ul>
                )}
              </details>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/devis?service=${sv.slug}`} className="btn btn-gold !py-2">Demander un devis</Link>
                <a href={waLink(s.whatsapp_1, `Bonjour AGENCE SPÉCIALE SÉCURITÉ. Je souhaite des renseignements sur : ${sv.title}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-wa !py-2">WhatsApp</a>
              </div>
            </div>
          </article>
        ))}
        <p className="pt-4 text-sm"><Link href="/domaines" className="font-semibold text-navy underline">Voir nos domaines d’intervention</Link></p>
      </div>
    </>
  );
}

export async function Domaines() {
  const domains = await getDomains();
  return (
    <>
      <PageTitle eyebrow="Nos clients" title="Nos domaines d’intervention" />
      <div className="section grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((d: any) => (
          <div key={d.id} className="overflow-hidden rounded-lg border-l-4 border-gold bg-white shadow-sm">
            {d.image_url && <img src={d.image_url} alt={d.title} className="h-40 w-full object-cover" />}
            <div className="p-5">
              <h2 className="font-bold text-navy">{d.title}</h2>
              {d.description && <p className="mt-2 text-sm text-gray-700">{d.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export async function Leadership() {
  const l = await getLeaderFull();
  if (!l) return <PageTitle title="Le leadership et la vision" />;
  const blocks: [string, string | null][] = [
    ['Profil professionnel', l.professional_profile], ['Vision du management', l.management_vision],
    ['Engagement dans le développement des entreprises', l.commitment], ['Rôle à la direction d’AGENCE SPÉCIALE SÉCURITÉ', l.role_in_agency],
  ];
  return (
    <>
      <PageTitle eyebrow="Direction" title="Le leadership et la vision" />
      <div className="section grid gap-8 md:grid-cols-[300px_1fr]">
        <img src={l.photo_url || '/images/pdg.jpg'} alt={l.full_name} className="w-full max-w-[300px] rounded-lg border-b-4 border-gold object-cover" />
        <div>
          <h2 className="text-2xl font-bold text-navy">{l.full_name}</h2>
          <ul className="mt-3 space-y-1 text-gray-700">{l.functions.map((f: string) => <li key={f}>• {f}</li>)}</ul>
          {blocks.map(([t, b]) => b ? <section key={t} className="mt-6"><h3 className="font-bold text-navy">{t}</h3><Text>{b}</Text></section> : null)}
        </div>
      </div>
      {l.president_message && (
        <section className="bg-gray-50"><div className="section max-w-3xl">
          <p className="eyebrow">Message officiel</p>
          <h2 className="h2">Le mot du Président-Directeur Général</h2>
          <Text>{l.president_message}</Text>
        </div></section>
      )}
    </>
  );
}

const LEGAL: Record<string, string> = {
  'mentions-legales': 'legal-notice', 'conditions-generales': 'terms',
  'confidentialite': 'privacy', 'conditions-souscription': 'subscription-terms',
};
export const LEGAL_SLUGS = Object.keys(LEGAL);

export async function Legal({ slug }: { slug: string }) {
  const key = LEGAL[slug];
  const p = await getPages([key]);
  return (
    <>
      <PageTitle title={p[key]?.title ?? 'Informations légales'} />
      <div className="section max-w-3xl">
        {p[key]?.body ? <Text>{p[key].body as string}</Text>
          : <p className="text-gray-600">Cette page sera complétée prochainement par l’entreprise.</p>}
      </div>
    </>
  );
}
