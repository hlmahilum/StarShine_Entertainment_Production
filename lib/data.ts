import { cache } from "react";
import { connection } from "next/server";
import { db, hasDatabase } from "./prisma";
import { settingsDefault, defaultHero } from "./content";
import { artists, productions, tour } from "./productions";
import { DateTime } from "luxon";
import type { EventStatus } from "@/generated/prisma/client";
export const settings = cache(async () => {
  await connection();
  if (!hasDatabase) return settingsDefault;
  return {
    ...settingsDefault,
    ...Object.fromEntries(
      (await db.siteSetting.findMany()).map((row) => [row.key, row.value]),
    ),
  };
});
export const eventInclude = {
  category: true,
  artists: { include: { artist: true } },
  tickets: { orderBy: { position: "asc" as const } },
  tourDate: { include: { tour: true } },
};
export const listEvents = cache(async () => {
  await connection();
  if (hasDatabase)
    return db.event.findMany({
      where: { published: true, status: { not: "ARCHIVED" } },
      include: eventInclude,
      orderBy: [{ position: "asc" }, { startsAt: "asc" }],
    });
  return productions.map((row) => ({
    ...row,
    id: row.slug,
    poster: "",
    banner: "",
    terms: "",
    sponsorship: "",
    position: 0,
    status: "SCHEDULED" as EventStatus,
    category: {
      name: row.tourSlug ? "Concert Tour" : "Live Concert",
      slug: row.categorySlug,
    },
    artists: artists
      .filter((a) => row.artistSlugs.includes(a.slug))
      .map((artist) => ({ artist: { ...artist, published: true } })),
    tickets: row.prices.map(([name, priceCents]) => ({
      name,
      priceCents,
      inclusions: name.startsWith("VIP")
        ? "Meet and greet with Ai-Ai Delas Alas"
        : "",
    })),
    tourDate: row.tourSlug ? { tour: { ...tour, published: true } } : null,
  }));
});
export type PublicEvent = Awaited<ReturnType<typeof listEvents>>[number];
export const listArtists = cache(async () => {
  await connection();
  if (hasDatabase)
    return db.artist.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
    });
  return artists.map((a) => ({
    ...a,
    photo: "",
    cover: "",
    socialLinks: "",
    stageName: "",
    featured: true,
  }));
});
export const listNews = cache(async () => {
  await connection();
  return hasDatabase
    ? db.newsPost.findMany({
        where: { published: true, publishedAt: { lte: new Date() } },
        include: { category: true },
        orderBy: { publishedAt: "desc" },
      })
    : [];
});
export const listSponsors = cache(async () => {
  await connection();
  return hasDatabase
    ? db.sponsor.findMany({
        where: { published: true },
        orderBy: [{ position: "asc" }, { name: "asc" }],
      })
    : [];
});
export const listGallery = cache(async () => {
  await connection();
  return hasDatabase
    ? db.galleryAlbum.findMany({
        where: {
          published: true,
          AND: [
            {
              OR: [
                { eventId: null },
                { event: { published: true, status: { not: "ARCHIVED" } } },
              ],
            },
            { OR: [{ artistId: null }, { artist: { published: true } }] },
          ],
        },
        include: {
          event: true,
          artist: true,
          images: { orderBy: { position: "asc" } },
          videos: { orderBy: { position: "asc" } },
        },
        orderBy: { position: "asc" },
      })
    : [];
});
export const slides = cache(async () => {
  await connection();
  const rows = hasDatabase
    ? await db.heroSlide.findMany({
        where: { published: true },
        orderBy: { position: "asc" },
      })
    : [];
  return rows.length
    ? rows
    : [{ ...defaultHero, secondaryUrl: (await settings()).ticketing }];
});
export const socials = cache(async () => {
  await connection();
  return hasDatabase
    ? db.socialMediaLink.findMany({
        where: { published: true },
        orderBy: { position: "asc" },
      })
    : [];
});
export function eventStatus(event: PublicEvent, now = new Date()) {
  if (
    ["CANCELLED", "POSTPONED", "ARCHIVED", "COMPLETED"].includes(event.status)
  )
    return event.status;
  if (event.endsAt <= now) return "COMPLETED";
  if (event.startsAt <= now) return "IN_PROGRESS";
  return event.status;
}
export const isUpcoming = (event: PublicEvent) =>
  ["SCHEDULED", "SOLD_OUT", "IN_PROGRESS", "POSTPONED"].includes(
    eventStatus(event),
  );
export const canBook = (event: PublicEvent) =>
  eventStatus(event) === "SCHEDULED" && Boolean(event.ticketUrl);
export const eventDate = (event: PublicEvent, date = event.startsAt) =>
  DateTime.fromJSDate(date, { zone: event.timezone }).setLocale("en-AU");
export const money = (cents: number) =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
export const artistNames = (e: PublicEvent) =>
  e.artists
    .filter((x) => x.artist.published)
    .map((x) => x.artist.name)
    .join(" & ");
