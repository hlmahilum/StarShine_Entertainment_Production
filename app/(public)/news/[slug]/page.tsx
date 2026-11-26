import { notFound } from "next/navigation";
import { Banner, Picture, SectionTitle, Structured } from "@/components/ui";
import { NewsCards } from "@/components/collections";
import { Share } from "@/components/media";
import { listNews } from "@/lib/data";
import { siteUrl } from "@/lib/content";
import { RichText } from "@/components/rich-text";
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) =>
  (await listNews()).find((a) => a.slug === slug);
export async function generateMetadata({ params }: Props) {
  const a = await find((await params).slug);
  return a
    ? {
        title: a.title,
        description: a.summary,
        alternates: { canonical: "/news/" + a.slug },
        openGraph: {
          type: "article" as const,
          title: a.title,
          description: a.summary,
          images: [a.image || "/images/arena.webp"],
        },
      }
    : {};
}
export default async function Article({ params }: Props) {
  const a = await find((await params).slug);
  if (!a) notFound();
  const url = new URL("/news/" + a.slug, siteUrl()).href,
    related = (await listNews())
      .filter((p) => p.id !== a.id && p.categoryId === a.categoryId)
      .slice(0, 3);
  return (
    <>
      <Structured
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.summary,
          datePublished: a.publishedAt?.toISOString(),
          dateModified: a.updatedAt.toISOString(),
          image: a.image || undefined,
          url,
          publisher: {
            "@type": "Organization",
            name: "StarShine Entertainment Production",
          },
        }}
      />
      <Banner eyebrow={a.category.name} title={a.title} text={a.summary} />
      <article className="wrap section narrow stack">
        {a.image && (
          <div className="detail-art">
            <Picture src={a.image} alt={a.title} />
          </div>
        )}
        {a.publishedAt && (
          <time dateTime={a.publishedAt.toISOString()}>
            {a.publishedAt.toLocaleDateString("en-AU", {
              timeZone: "Australia/Sydney",
              dateStyle: "long",
            })}
          </time>
        )}
        <RichText value={a.body} />
        <Share url={url} title={a.title} />
      </article>
      {related.length > 0 && (
        <section className="wrap section">
          <SectionTitle title="Related News" />
          <NewsCards posts={related} />
        </section>
      )}
    </>
  );
}
