import { Banner } from "@/components/ui";
import { NewsCards } from "@/components/collections";
import { listNews } from "@/lib/data";
export const metadata = {
  title: "News & Updates",
  alternates: { canonical: "/news" },
};
export default async function News() {
  return (
    <>
      <Banner
        eyebrow="FROM STARSHINE"
        title="News & Updates"
        text="Concert announcements, ticket releases and artist news."
      />
      <section className="wrap section">
        <NewsCards posts={await listNews()} />
      </section>
    </>
  );
}
