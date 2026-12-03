import Image from 'next/image';
import Link from 'next/link';
import { getLeader, getServices, getSettings, waLink } from '@/lib/data';

export const revalidate = 60;

export default async function Home() {
  const [s, services, leader] = await Promise.all([getSettings(), getServices(), getLeader()]);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-deep text-white">
        <Image src="/images/equipe.jpg" alt="Équipe de sécurité Agence Spéciale" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-32">
          <p className="eyebrow">Sécurité privée · Libreville, Gabon</p>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{s.slogan}</h1>
          <p className="mt-5 max-w-2xl text-base text-white/85 md:text-lg">
            Protéger les personnes. Sécuriser les biens. Prévenir les risques.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/services" className="btn btn-gold">DÉCOUVRIR NOS SERVICES</Link>
            <Link href="/devis" className="btn btn-outline">DEMANDER UN DEVIS</Link>
            <a href={waLink(s.whatsapp_1, s.whatsapp_default_message)} target="_blank" rel="noopener noreferrer" className="btn btn-wa">Écrire sur WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="section">
        <p className="eyebrow">Qui sommes-nous</p>
        <h2 className="h2">Vigilance, discipline et qualité de service</h2>
        <p className="mt-4 max-w-3xl text-gray-700">
          AGENCE SPÉCIALE SÉCURITÉ est une entreprise spécialisée dans la sécurité privée, la surveillance, le gardiennage et la prévention des risques. Nous accompagnons les particuliers, les entreprises et les organisations dans la protection des personnes, des biens et des installations.
        </p>
        <Link href="/a-propos" className="btn btn-navy mt-6">En savoir plus</Link>
      </section>

      <section className="bg-gray-50">
        <div className="section">
          <p className="eyebrow">Nos services</p>
          <h2 className="h2">Cinq prestations de sécurité</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((sv) => (
              <article key={sv.slug} className="flex flex-col rounded-lg border-t-4 border-gold bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-navy">{sv.title}</h3>
                <p className="mt-3 flex-1 text-sm text-gray-700">{sv.short_description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/services#${sv.slug}`} className="btn btn-navy !py-2">En savoir plus</Link>
                  <Link href={`/devis?service=${sv.slug}`} className="btn btn-gold !py-2">Devis</Link>
                  <a href={waLink(s.whatsapp_1, `Bonjour AGENCE SPÉCIALE SÉCURITÉ. Je souhaite des renseignements sur : ${sv.title}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-wa !py-2">WhatsApp</a>
                </div>
              </article>
            ))}
            {services.length === 0 && <p className="text-sm text-gray-600">Les services s’afficheront dès que la base Supabase sera connectée.</p>}
          </div>
        </div>
      </section>

      {leader && (
        <section className="section grid items-center gap-8 md:grid-cols-[280px_1fr]">
          <Image src="/images/pdg.jpg" alt={leader.full_name} width={1058} height={1280} className="w-full max-w-[280px] rounded-lg border-b-4 border-gold object-cover" />
          <div>
            <p className="eyebrow">Le leadership et la vision</p>
            <h2 className="h2">{leader.full_name}</h2>
            <p className="mt-2 font-medium text-navy">Président-Directeur Général</p>
            <ul className="mt-4 space-y-1 text-sm text-gray-700">
              {leader.functions.map((f) => <li key={f}>• {f}</li>)}
            </ul>
            <Link href="/leadership" className="btn btn-navy mt-6">Découvrir le leadership</Link>
          </div>
        </section>
      )}

      <section className="bg-navy text-white">
        <div className="section grid items-center gap-8 md:grid-cols-2">
          <div>
            <p className="eyebrow">Notre équipe</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Des agents formés et disciplinés</h2>
            <p className="mt-4 text-white/85">Découvrez les agents et les équipes qui assurent votre sécurité sur le terrain.</p>
            <Link href="/equipe" className="btn btn-gold mt-6">Voir l’équipe</Link>
          </div>
          <Image src="/images/equipe.jpg" alt="Équipe de sécurité" width={1280} height={960} className="w-full rounded-lg" />
        </div>
      </section>

      <section className="section flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <Image src="/images/logo-bbs.jpg" alt="Logo BBS" width={720} height={546} className="h-28 w-auto rounded" />
        <div>
          <p className="eyebrow">Notre groupe</p>
          <h2 className="h2">{s.group_mention}</h2>
          <Link href="/bbs-group-holding" className="btn btn-navy mt-4">DÉCOUVREZ BBS GROUP HOLDING</Link>
        </div>
      </section>
    </>
  );
}
