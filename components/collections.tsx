import Link from "next/link";
import { listNews, listSponsors } from "@/lib/data";
import { Empty, Picture } from "./ui";
export function NewsCards({
  posts,
}: {
  posts: Awaited<ReturnType<typeof listNews>>;
}) {
  if (!posts.length)
    return (
      <Empty>New announcements will appear here as they’re published.</Empty>
    );
  return (
    <div className="three-grid">
      {posts.map((post) => (
        <article key={post.id} className="panel news-card">
          <Link
            className="news-image"
            href={"/news/" + post.slug}
            aria-label={post.title}
          >
            <Picture src={post.image} alt={post.image ? post.title : ""} />
          </Link>
          <div>
            <div className="eyebrow">{post.category.name}</div>
            <h3>{post.title}</h3>
            {post.publishedAt && (
              <time
                className="event-meta"
                dateTime={post.publishedAt.toISOString()}
              >
                {post.publishedAt.toLocaleDateString("en-AU", {
                  timeZone: "Australia/Sydney",
                  dateStyle: "long",
                })}
              </time>
            )}
            <p>{post.summary}</p>
            <Link className="text-link" href={"/news/" + post.slug}>
              Read More
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
export function SponsorGrid({
  sponsors,
}: {
  sponsors: Awaited<ReturnType<typeof listSponsors>>;
}) {
  if (!sponsors.length)
    return (
      <Empty>
        Interested in reaching audiences across Australia?{" "}
        <Link href="/sponsors#inquire" className="text-link">
          Explore sponsorship opportunities
        </Link>
      </Empty>
    );
  return (
    <>
      {Array.from(new Set(sponsors.map((s) => s.category))).map((category) => (
        <section key={category} className="stack sponsor-section">
          <h3>{category}</h3>
          <div className="three-grid">
            {sponsors
              .filter((s) => s.category === category)
              .map((s) => (
                <article className="panel padding" key={s.id}>
                  {s.logo && (
                    <div className="sponsor-logo">
                      <Picture src={s.logo} alt={s.name} />
                    </div>
                  )}
                  {s.website ? (
                    <a className="text-link" href={s.website}>
                      {s.name}
                    </a>
                  ) : (
                    s.name
                  )}
                </article>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
