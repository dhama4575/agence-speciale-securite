import { getGroup, getMedia, getNews } from '@/lib/content';
import { getSettings } from '@/lib/data';
import { toEmbed } from '@/lib/browserClient';
import { PageTitle } from './PagesInfo';

const isVideoFile = (u: string) => /\.(mp4|webm|mov)(\?|$)/i.test(u);

function Video({ url }: { url: string }) {
  const yt = toEmbed(url);
  if (yt) return <iframe src={yt} title="Vidéo" loading="lazy" allowFullScreen className="aspect-video w-full rounded-md" />;
  if (isVideoFile(url)) return <video src={url} controls preload="metadata" className="w-full rounded-md" />;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-navy !py-2">Voir la vidéo</a>;
}

export async function Bbs() {
  const { info, companies } = await getGroup();
  return (
    <>
      <PageTitle eyebrow="Notre groupe" title={info?.title ?? 'DÉCOUVREZ BBS GROUP HOLDING'} />
      <div className="section">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <img src={info?.logo_url || '/images/logo-bbs.jpg'} alt="Logo BBS" className="h-32 w-auto rounded" />
          <p className="font-semibold text-navy">AGENCE SPÉCIALE SÉCURITÉ, une entreprise du groupe BBS GROUP HOLDING.</p>
        </div>
        {info?.presentation && <p className="mt-6 max-w-3xl whitespace-pre-line text-gray-700">{info.presentation}</p>}
        {info?.vision && <><h2 className="h2 mt-8">Notre vision</h2><p className="mt-3 max-w-3xl whitespace-pre-line text-gray-700">{info.vision}</p></>}
        <h2 className="h2 mt-12">Les entreprises du groupe</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {companies.map((c: any) => (
            <article key={c.id} className="lift flex flex-col rounded-lg border-t-4 border-gold bg-white p-5 shadow-sm">
              {c.logo_url && <img src={c.logo_url} alt={c.name} className="mb-3 h-16 w-auto object-contain" />}
              <h3 className="font-bold text-navy">{c.name}</h3>
              {c.activity_domain && <p className="mt-1 text-xs font-semibold uppercase text-gold">{c.activity_domain}</p>}
              {c.description && <p className="mt-2 flex-1 text-sm text-gray-700">{c.description}</p>}
              {c.website_url?.startsWith('http') && (
                <a href={c.website_url} target="_blank" rel="noopener noreferrer" className="btn btn-navy mt-4 !py-2">Visiter le site</a>
              )}
            </article>
          ))}
        </div>
      </div>
    </>
  );
}

export async function Equipe() {
  const [media, s] = await Promise.all([getMedia(), getSettings()]);
  const photos = media.filter((m: any) => m.kind === 'photo');
  const videos = media.filter((m: any) => m.kind === 'video');
  return (
    <>
      <PageTitle eyebrow="Notre équipe" title="Nos agents et nos équipes" />
      <div className="section">
        <img src={s.team_image || '/images/equipe.jpg'} alt="Équipe de sécurité Agence Spéciale" className="w-full max-w-3xl rounded-lg" />
        {photos.length > 0 && (
          <>
            <h2 className="h2 mt-12">Galerie photos</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
              {photos.map((m: any) => (
                <figure key={m.id}>
                  <img src={m.url} alt={m.title ?? 'Photo'} loading="lazy" className="lift aspect-square w-full rounded-md object-cover" />
                  {m.title && <figcaption className="mt-1 text-xs text-gray-600">{m.title}</figcaption>}
                </figure>
              ))}
            </div>
          </>
        )}
        {videos.length > 0 && (
          <>
            <h2 className="h2 mt-12">Vidéos</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {videos.map((m: any) => (
                <div key={m.id}><Video url={m.url} />{m.title && <p className="mt-1 text-sm font-medium">{m.title}</p>}</div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export async function Actualites() {
  const posts = await getNews();
  return (
    <>
      <PageTitle eyebrow="Actualités" title="Actualités et vie de l’agence" />
      <div className="section max-w-3xl space-y-8">
        {posts.length === 0 && <p className="text-gray-600">Aucune actualité publiée pour le moment.</p>}
        {posts.map((p: any) => (
          <article key={p.id} className="overflow-hidden rounded-lg border bg-white shadow-sm">
            {p.cover_url && <img src={p.cover_url} alt={p.title} className="h-56 w-full object-cover" />}
            <div className="p-5">
              <p className="text-xs uppercase tracking-wide text-gold">
                {p.category}{p.published_at ? ` · ${new Date(p.published_at).toLocaleDateString('fr-FR')}` : ''}
              </p>
              <h2 className="mt-1 text-xl font-bold text-navy">{p.title}</h2>
              {p.excerpt && <p className="mt-2 text-gray-700">{p.excerpt}</p>}
              {p.content && <p className="mt-3 whitespace-pre-line text-gray-700">{p.content}</p>}
              {p.video_url && <div className="mt-4"><Video url={p.video_url} /></div>}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
