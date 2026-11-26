import { listArtists, listEvents, listNews } from "@/lib/data";
import { siteUrl } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const [events, artists, news] = await Promise.all([
    listEvents(),
    listArtists(),
    listNews(),
  ]);
  return [
    ...[
      "/",
      "/about",
      "/events",
      "/events/upcoming",
      "/events/past",
      "/events/tours",
      "/artists",
      "/gallery",
      "/news",
      "/sponsors",
      "/contact",
      "/privacy",
      "/terms",
      "/ticket-terms",
    ],
    ...events.map((x) => "/events/" + x.slug),
    ...artists.map((x) => "/artists/" + x.slug),
    ...news.map((x) => "/news/" + x.slug),
  ].map((path) => ({ url: new URL(path, siteUrl()).href }));
}
