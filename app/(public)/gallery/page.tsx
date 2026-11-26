import { Banner, Empty } from "@/components/ui";
import { MediaGrid } from "@/components/media";
import { listGallery } from "@/lib/data";
export const metadata = {
  title: "Gallery",
  alternates: { canonical: "/gallery" },
};
export default async function Gallery({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; category?: string }>;
}) {
  const [albums, q] = await Promise.all([listGallery(), searchParams]);
  const events = Array.from(
    new Map(
      albums.flatMap((a) =>
        a.event
          ? [[a.event.slug, a.event.title + " · " + a.event.city] as const]
          : [],
      ),
    ),
  );
  const categories = Array.from(new Set(albums.map((a) => a.category)));
  const matches = albums.filter(
    (a) =>
      (!q.event || a.event?.slug === q.event) &&
      (!q.category || a.category === q.category),
  );
  return (
    <>
      <Banner
        eyebrow="BEHIND THE SPOTLIGHT"
        title="Photo & Video Gallery"
        text="Explore performances, audience moments and backstage highlights."
      />
      <section className="wrap section stack">
        {albums.length > 0 && (
          <form className="form" action="/gallery">
            <label>
              Event
              <select name="event" defaultValue={q.event || ""}>
                <option value="">All events</option>
                {events.map(([slug, title]) => (
                  <option key={slug} value={slug}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select name="category" defaultValue={q.category || ""}>
                <option value="">All categories</option>
                {categories.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <button className="button solid">Filter Gallery</button>
          </form>
        )}
        {matches.length ? (
          matches.map((a) => (
            <section id={a.slug} key={a.id} className="stack">
              <div className="eyebrow">{a.category}</div>
              <h2>{a.title}</h2>
              <MediaGrid images={a.images} videos={a.videos} />
            </section>
          ))
        ) : (
          <Empty>
            {albums.length
              ? "No albums match your filters."
              : "Concert photography and videos will appear here as albums are published."}
          </Empty>
        )}
      </section>
    </>
  );
}
