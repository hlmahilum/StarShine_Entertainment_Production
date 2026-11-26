import { Banner, ArtistCard, Empty } from "@/components/ui";
import { listArtists } from "@/lib/data";
export const metadata = {
  title: "Artists",
  alternates: { canonical: "/artists" },
};
export default async function Artists() {
  const records = await listArtists();
  return (
    <>
      <Banner
        eyebrow="ON STAGE"
        title="Artists"
        text="Meet the Filipino talent featured in StarShine productions."
      />
      <section className="wrap section">
        {records.length ? (
          <div className="three-grid">
            {records.map((artist) => (
              <ArtistCard key={artist.slug} artist={artist} />
            ))}
          </div>
        ) : (
          <Empty>Artist profiles will appear here when published.</Empty>
        )}
      </section>
    </>
  );
}
