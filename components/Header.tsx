'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { browserDb } from '@/lib/browserClient';

const links = [
  ['/', 'Accueil'], ['/a-propos', 'À propos'], ['/services', 'Services'], ['/domaines', 'Domaines'],
  ['/equipe', 'Équipe'], ['/actualites', 'Actualités'], ['/bbs-group-holding', 'Groupe BBS'], ['/partenaires', 'Partenaires'], ['/contact', 'Contact'],
];

export default function Header({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Le menu se ferme dès qu'on change de page, ou avec la touche Échap.
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Le bouton « Administration » n'apparaît que pour l'administrateur connecté.
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const db = browserDb();
        const { data: { session } } = await db.auth.getSession();
        if (!session) { if (!off) setIsAdmin(false); return; }
        const { data } = await db.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
        if (!off) setIsAdmin(!!data);
      } catch { /* ignoré */ }
    })();
    return () => { off = true; };
  }, [pathname]);

  const inAdmin = pathname.startsWith('/admin');
  const back = () => { if (window.history.length > 1) router.back(); else router.push('/'); };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#121212] text-white" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flag-bar" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-2">
          <Link href="/" className="flex items-center gap-3" aria-label={name}>
            <Image src="/images/logo-agence.jpg" alt="Logo Agence Spéciale Sécurité" width={720} height={968} className="h-14 w-auto" priority />
            <span className="hidden text-sm font-bold leading-tight tracking-wide sm:block">AGENCE SPÉCIALE<br /><span className="text-gold">SÉCURITÉ</span></span>
          </Link>
          <nav className="hidden items-center gap-4 text-sm xl:flex">
            {links.map(([href, label]) => <Link key={href} href={href} className={`hover:text-gold ${pathname === href ? 'text-gold' : 'text-white/85'}`}>{label}</Link>)}
            <Link href="/devis" className="btn btn-gold !py-2">Demander un devis</Link>
          </nav>
          <div className="flex items-center gap-2">
            {isAdmin && !inAdmin && <Link href="/admin" className="btn btn-gold !px-3 !py-2 text-xs">⚙ Administration</Link>}
            <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="btn btn-outline !py-2 xl:hidden">{open ? 'Fermer' : 'Menu'}</button>
          </div>
        </div>
        {open && (
          <>
            <button type="button" aria-label="Fermer le menu" className="fixed inset-0 -z-10 h-screen w-screen cursor-default bg-black/40" onClick={() => setOpen(false)} />
            <div className="border-t border-white/10 bg-[#121212] px-5 pb-4 xl:hidden">
              <div className="mx-auto max-w-6xl">
                {links.map(([href, label]) => (
                  <Link key={href} href={href} onClick={() => setOpen(false)} className={`block rounded px-3 py-3 text-sm hover:bg-white/10 ${pathname === href ? 'text-gold' : ''}`}>{label}</Link>
                ))}
                <Link href="/devis" onClick={() => setOpen(false)} className="btn btn-gold mt-2 w-full">Demander un devis</Link>
                {isAdmin && !inAdmin && <Link href="/admin" onClick={() => setOpen(false)} className="btn btn-outline mt-2 w-full">⚙ Administration</Link>}
              </div>
            </div>
          </>
        )}
      </header>
      {pathname !== '/' && (
        <div className="border-b bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-5 px-5 py-2 text-sm">
            <button type="button" onClick={back} className="font-semibold text-navy">← Retour</button>
            <Link href="/" className="text-gray-600 underline">Accueil</Link>
          </div>
        </div>
      )}
    </>
  );
}
