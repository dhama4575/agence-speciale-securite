import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import SWRegister from '@/components/SWRegister';
import { getSettings } from '@/lib/data';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'AGENCE SPÉCIALE SÉCURITÉ – Sécurité privée à Libreville, Gabon', template: '%s | AGENCE SPÉCIALE SÉCURITÉ' },
  description: 'Sécurité privée, surveillance, gardiennage et prévention des risques à Libreville, Gabon. Agent simple, armé, cynophile, sécurité incendie, garde rapprochée.',
  applicationName: 'Agence Spéciale Sécurité',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Agence Spéciale', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  openGraph: {
    type: 'website', locale: 'fr_GA', siteName: 'AGENCE SPÉCIALE SÉCURITÉ',
    title: 'AGENCE SPÉCIALE SÉCURITÉ – Votre sécurité, notre priorité.',
    description: 'Sécurité privée, surveillance et gardiennage à Libreville, Gabon.',
    images: [{ url: '/images/equipe.jpg', width: 1280, height: 960 }],
  },
};
export const viewport: Viewport = { themeColor: '#0B1F4B', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <html lang="fr">
      <body>
        <Header name={s.company_name} />
        <main>{children}</main>
        <Footer s={s} />
        <WhatsAppFloat s={s} />
        <SWRegister />
      </body>
    </html>
  );
}
