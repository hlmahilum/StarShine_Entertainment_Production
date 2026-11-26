import { notFound } from "next/navigation";
import { Banner, EventCard, Picture, SectionTitle } from "@/components/ui";
import { MediaGrid } from "@/components/media";
import { listArtists, listEvents, listGallery } from "@/lib/data";
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) =>
  (await listArtists()).find((a) => a.slug === slug);
export async function generateMetadata({ params }: Props) {
  const a = await find((await params).slug);
  return a
    ? {
        title: a.name,
        description: a.bio,
        alternates: { canonical: "/artists/" + a.slug },
        openGraph: { images: [a.cover || a.photo || "/images/arena.webp"] },
      }
    : {};
}
export default async function Artist({ params }: Props) {
  const a = await find((await params).slug);
  if (!a) notFound();
  const [events, albums] = await Promise.all([listEvents(), listGallery()]);
  const associated = events.filter((e) =>
    e.artists.some((x) => x.artist.slug === a.slug),
  );
  const gallery = albums.filter((x) => x.artist?.slug === a.slug);
  return (
    <>
      <Banner
        eyebrow={a.category}
        title={a.name}
        text={a.stageName || undefined}
      />
      {a.cover && (
        <div className="detail-art">
          <Picture src={a.cover} alt="" />
        </div>
      )}
      <section className="wrap section stack">
        {a.photo && (
          <div className="detail-art">
            <Picture src={a.photo} alt={a.name} />
          </div>
        )}
        <h2>Biography</h2>
        <p className="prose-text">{a.bio}</p>
        {a.highlights && (
          <>
            <h3>Career Highlights</h3>
            <p className="prose-text">{a.highlights}</p>
          </>
        )}
        {a.socialLinks
          .split(/\n/)
          .map((x) => x.trim())
          .filter((x) => x.startsWith("https://"))
          .map((x) => (
            <a className="text-link" href={x} key={x}>
              {new URL(x).hostname}
            </a>
          ))}
      </section>
      {associated.length > 0 && (
        <section className="wrap section">
          <SectionTitle title="Associated Events" />
          <div className="event-grid">
            {associated.map((e) => (
              <EventCard key={e.slug} event={e} />
            ))}
          </div>
        </section>
      )}
      {gallery.length > 0 && (
        <section className="wrap section stack">
          <SectionTitle title="Artist Gallery" />
          {gallery.map((x) => (
            <MediaGrid key={x.id} images={x.images} videos={x.videos} />
          ))}
        </section>
      )}
    </>
  );
}
