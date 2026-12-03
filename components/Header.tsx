import Image from 'next/image';
import Link from 'next/link';

const links = [
  ['/', 'Accueil'], ['/a-propos', 'À propos'], ['/services', 'Services'],
  ['/equipe', 'Équipe'], ['/actualites', 'Actualités'], ['/bbs-group-holding', 'Groupe BBS'], ['/contact', 'Contact'],
];

export default function Header({ name }: { name: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gold/30 bg-[#121212] text-white" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2">
        <Link href="/" className="flex items-center gap-3" aria-label={name}>
          <Image src="/images/logo-agence.jpg" alt="Logo Agence Spéciale Sécurité" width={720} height={968} className="h-14 w-auto" priority />
          <span className="hidden text-sm font-bold leading-tight tracking-wide sm:block">AGENCE SPÉCIALE<br /><span className="text-gold">SÉCURITÉ</span></span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm lg:flex">
          {links.map(([href, label]) => <Link key={href} href={href} className="text-white/85 hover:text-gold">{label}</Link>)}
          <Link href="/devis" className="btn btn-gold !py-2">Demander un devis</Link>
        </nav>
        <details className="relative lg:hidden">
          <summary className="btn btn-outline cursor-pointer list-none !py-2">Menu</summary>
          <div className="absolute right-0 mt-2 w-64 rounded-md border border-gold/30 bg-[#121212] p-3 shadow-xl">
            {links.map(([href, label]) => <Link key={href} href={href} className="block rounded px-3 py-3 text-sm hover:bg-white/10">{label}</Link>)}
            <Link href="/devis" className="btn btn-gold mt-2 w-full">Demander un devis</Link>
          </div>
        </details>
      </div>
    </header>
  );
}
