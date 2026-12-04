import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import { getLeader, getServices, getSettings, waLink } from '@/lib/data';
import { getNews } from '@/lib/content';

export const revalidate = 60;

const PILLARS = [
  { icon: '🛡️', title: 'Protéger les personnes', color: 'border-[#009E60]' },
  { icon: '🏢', title: 'Sécuriser les biens', color: 'border-[#FCD116]' },
  { icon: '👁️', title: 'Prévenir les risques', color: 'border-[#3A75C4]' },
];

export default async function Home() {
  const [s, services, leader, news] = await Promise.all([getSettings(), getServices(), getLeader(), getNews()]);
  return (
    <>
      <noscript><style>{'.reveal{opacity:1;transform:none}'}</style></noscript>

      {/* ACCUEIL */}
      <section className="relative isolate overflow-hidden bg-navy-deep text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.hero_image || '/images/equipe.jpg'} alt="Équipe de sécurité Agence Spéciale" className="kenburns absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-32">
          <Reveal>
            <p className="eyebrow">🇬🇦 Sécurité privée · Libreville, Gabon</p>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{s.hero_title || s.slogan}</h1>
            <p className="mt-5 max-w-2xl text-base text-white/85 md:text-lg">{s.hero_subtitle || 'Protéger les personnes. Sécuriser les biens. Prévenir les risques.'}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/services" className="btn btn-gold">DÉCOUVRIR NOS SERVICES</Link>
              <Link href="/devis" className="btn btn-outline">DEMANDER UN DEVIS</Link>
              <a href={waLink(s.whatsapp_1, s.whatsapp_default_message)} target="_blank" rel="noopener noreferrer" className="btn btn-wa pulse-soft">Écrire sur WhatsApp</a>
            </div>
          </Reveal>
        </div>
        <div className="flag-bar absolute inset-x-0 bottom-0" />
      </section>

      {/* TROIS ENGAGEMENTS */}
      <section className="section !pb-6">
        <div className="grid gap-4 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <Reveal key={p.title} delay={i * 120}>
              <div className={`lift rounded-lg border-t-4 ${p.color} bg-white p-6 text-center shadow-sm`}>
                <div className="text-4xl" aria-hidden>{p.icon}</div>
                <p className="mt-3 font-bold text-navy">{p.title}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* QUI SOMMES-NOUS */}
      <section className="section">
        <Reveal>
          <p className="eyebrow">Qui sommes-nous</p>
          <h2 className="h2">{s.about_title || 'Vigilance, discipline et qualité de service'}</h2>
          <p className="mt-4 max-w-3xl whitespace-pre-line text-gray-700">
            {s.about_text || 'AGENCE SPÉCIALE SÉCURITÉ est une entreprise spécialisée dans la sécurité privée, la surveillance, le gardiennage et la prévention des risques. Nous accompagnons les particuliers, les entreprises et les organisations dans la protection des personnes, des biens et des installations.'}
          </p>
          <Link href="/a-propos" className="btn btn-navy mt-6">En savoir plus</Link>
        </Reveal>
      </section>

      {/* SERVICES */}
      <section className="bg-gray-50">
        <div className="section">
          <Reveal><p className="eyebrow">Nos services</p><h2 className="h2">Cinq prestations de sécurité</h2></Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((sv, i) => (
              <Reveal key={sv.slug} delay={(i % 3) * 120}>
                <article className="lift flex h-full flex-col rounded-lg border-t-4 border-gold bg-white p-6 shadow-sm">
                  {sv.image_url && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={sv.image_url} alt={sv.title} className="mb-4 h-40 w-full rounded object-cover" />)}
                  <h3 className="text-lg font-bold text-navy">{sv.title}</h3>
                  <p className="mt-3 flex-1 text-sm text-gray-700">{sv.short_description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link href={`/services#${sv.slug}`} className="btn btn-navy !py-2">En savoir plus</Link>
                    <Link href={`/devis?service=${sv.slug}`} className="btn btn-gold !py-2">Devis</Link>
                    <a href={waLink(s.whatsapp_1, `Bonjour AGENCE SPÉCIALE SÉCURITÉ. Je souhaite des renseignements sur : ${sv.title}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-wa !py-2">WhatsApp</a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AU SERVICE DU GABON */}
      <section className="bg-navy text-white">
        <div className="flag-bar" />
        <div className="section grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <Reveal>
            <p className="eyebrow">🇬🇦 Gabon</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">{s.gabon_title || 'Une entreprise gabonaise au service de votre sécurité'}</h2>
            <p className="mt-4 max-w-2xl whitespace-pre-line text-white/85">
              {s.gabon_text || 'Basée à Libreville, AGENCE SPÉCIALE SÉCURITÉ accompagne les entreprises, administrations, commerces, résidences et organisations dans la protection des personnes et des biens.'}
            </p>
            <Link href="/domaines" className="btn btn-gold mt-6">Nos domaines d’intervention</Link>
          </Reveal>
          <div className="text-7xl md:text-8xl" aria-hidden>🇬🇦</div>
        </div>
        <div className="flag-bar" />
      </section>

      {/* DIRIGEANT */}
      {leader && (
        <section className="section grid items-center gap-8 md:grid-cols-[280px_1fr]">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={leader.photo_url || '/images/pdg.jpg'} alt={leader.full_name} className="w-full max-w-[280px] rounded-lg border-b-4 border-gold object-cover" />
          </Reveal>
          <Reveal delay={150}>
            <p className="eyebrow">Le leadership et la vision</p>
            <h2 className="h2">{leader.full_name}</h2>
            <p className="mt-2 font-medium text-navy">Président-Directeur Général</p>
            <ul className="mt-4 space-y-1 text-sm text-gray-700">{leader.functions.map((f) => <li key={f}>• {f}</li>)}</ul>
            <Link href="/leadership" className="btn btn-navy mt-6">Découvrir le leadership</Link>
          </Reveal>
        </section>
      )}

      {/* ÉQUIPE */}
      <section className="bg-navy-deep text-white">
        <div className="section grid items-center gap-8 md:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Notre équipe</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">{s.team_title || 'Des agents formés et disciplinés'}</h2>
            <p className="mt-4 whitespace-pre-line text-white/85">{s.team_text || 'Découvrez les agents et les équipes qui assurent votre sécurité sur le terrain.'}</p>
            <div className="mt-4 h-1 w-24 rounded bg-[#D62828]" />
            <Link href="/equipe" className="btn btn-gold mt-6">Voir l’équipe</Link>
          </Reveal>
          <Reveal delay={150}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.team_image || '/images/equipe.jpg'} alt="Équipe de sécurité" className="lift w-full rounded-lg" />
          </Reveal>
        </div>
      </section>

      {/* ACTUALITÉS */}
      {news.length > 0 && (
        <section className="section">
          <Reveal><p className="eyebrow">Actualités</p><h2 className="h2">La vie de l’agence</h2></Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {news.slice(0, 3).map((p: any, i: number) => (
              <Reveal key={p.id} delay={i * 120}>
                <Link href="/actualites" className="lift block overflow-hidden rounded-lg border bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.cover_url && <img src={p.cover_url} alt={p.title} className="h-40 w-full object-cover" />}
                  <div className="p-4">
                    <p className="text-xs uppercase text-gold">{p.category}</p>
                    <p className="mt-1 font-bold text-navy">{p.title}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* GROUPE BBS */}
      <section className="section flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <Reveal><Image src="/images/logo-bbs.jpg" alt="Logo BBS" width={720} height={546} className="h-28 w-auto rounded" /></Reveal>
        <Reveal delay={150}>
          <p className="eyebrow">Notre groupe</p>
          <h2 className="h2">{s.group_mention}</h2>
          <Link href="/bbs-group-holding" className="btn btn-navy mt-4">DÉCOUVREZ BBS GROUP HOLDING</Link>
        </Reveal>
      </section>

      {/* APPEL À L'ACTION */}
      <section className="bg-gold">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-5 py-10 md:flex-row md:items-center md:justify-between">
          <h2 className="text-2xl font-extrabold text-navy-deep">Besoin d’une solution de sécurité ?</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/devis" className="btn btn-navy">DEMANDER UN DEVIS</Link>
            <a href={waLink(s.whatsapp_1, s.whatsapp_default_message)} target="_blank" rel="noopener noreferrer" className="btn btn-wa">WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
