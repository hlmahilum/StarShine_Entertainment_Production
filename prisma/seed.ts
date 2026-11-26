import { db } from "../lib/prisma";
import { hash } from "bcryptjs";
import { z } from "zod";
import { artists, productions, tour } from "../lib/productions";
import {
  categories,
  newsCategories,
  settingsDefault,
  slugify,
  defaultHero,
} from "../lib/content";

async function seed() {
  const email = z.email().parse(process.env.ADMIN_EMAIL?.toLowerCase());
  const password = z
    .string()
    .min(14)
    .refine((value) => Buffer.byteLength(value) <= 72)
    .parse(process.env.ADMIN_PASSWORD);
  await db.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: "Site Administrator",
      passwordHash: await hash(password, 12),
      role: "SUPER",
    },
  });
  await db.$transaction(async (tx) => {
    for (const name of categories)
      await tx.eventCategory.upsert({
        where: { slug: slugify(name) },
        update: {},
        create: { name, slug: slugify(name) },
      });
    for (const name of newsCategories)
      await tx.newsCategory.upsert({
        where: { slug: slugify(name) },
        update: {},
        create: { name, slug: slugify(name) },
      });
    for (const [key, value] of Object.entries(settingsDefault))
      await tx.siteSetting.upsert({
        where: { key },
        update: {},
        create: { key, value },
      });
    if (!(await tx.heroSlide.count()))
      await tx.heroSlide.create({ data: { ...defaultHero, published: true } });
    const savedTour = await tx.concertTour.upsert({
      where: { slug: tour.slug },
      update: {},
      create: { ...tour, published: true },
    });
    for (const artist of artists)
      await tx.artist.upsert({
        where: { slug: artist.slug },
        update: {},
        create: { ...artist, published: true, featured: true },
      });
    for (const {
      artistSlugs,
      categorySlug,
      tourSlug,
      prices,
      ...event
    } of productions) {
      if (await tx.event.findUnique({ where: { slug: event.slug } })) continue;
      await tx.event.create({
        data: {
          ...event,
          published: true,
          category: { connect: { slug: categorySlug } },
          artists: {
            create: artistSlugs.map((slug) => ({
              artist: { connect: { slug } },
            })),
          },
          tickets: {
            create: prices.map(([name, priceCents], position) => ({
              name,
              priceCents,
              position,
              inclusions: name.startsWith("VIP")
                ? "Meet and greet with Ai-Ai Delas Alas"
                : "",
            })),
          },
          ...(tourSlug
            ? { tourDate: { create: { tourId: savedTour.id } } }
            : {}),
        },
      });
    }
  });
}
seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
