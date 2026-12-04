import Image from 'next/image';
import Link from 'next/link';
import { formatPhone, waLink } from '@/lib/data';
import { PartnersStrip } from './Partners';

export default function Footer({ s }: { s: Record<string, string> }) {
  return (
    <>
    <PartnersStrip />
    <footer className="bg-navy-deep text-white/80">
      <div className="flag-bar" />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3">
        <div>
          <Image src="/images/logo-agence.jpg" alt="Logo Agence Spéciale Sécurité" width={720} height={968} className="h-24 w-auto" />
          <p className="mt-4 text-sm">{s.slogan}</p>
          <p className="mt-2 text-sm">🇬🇦 Libreville, Gabon</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-gold">Contact</p>
          <p className="mt-3">{s.address}</p>
          {[s.whatsapp_1, s.whatsapp_2].map((n) => (
            <p key={n} className="mt-2"><a className="underline decoration-gold/60 underline-offset-4" href={waLink(n, s.whatsapp_default_message)} target="_blank" rel="noopener noreferrer">{formatPhone(n)} (WhatsApp)</a></p>
          ))}
        </div>
        <div className="text-sm">
          <p className="font-semibold text-gold">Informations</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/mentions-legales">Mentions légales</Link></li>
            <li><Link href="/conditions-generales">Conditions générales de service</Link></li>
            <li><Link href="/confidentialite">Politique de confidentialité</Link></li>
            <li><Link href="/conditions-souscription">Conditions de souscription</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-5 py-6 sm:flex-row sm:items-center">
          <Link href="/bbs-group-holding" aria-label="Découvrez BBS GROUP HOLDING">
            <Image src="/images/logo-bbs.jpg" alt="Logo BBS" width={720} height={546} className="h-20 w-auto rounded" />
          </Link>
          <p className="text-sm">{s.group_mention}</p>
        </div>
      </div>
      <div className="flag-bar" />
    </footer>
    </>
  );
}
