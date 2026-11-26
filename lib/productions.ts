import { DateTime } from "luxon";
export const artists = [
  {
    name: "Ai-Ai Delas Alas",
    slug: "ai-ai-delas-alas",
    category: "Comedy",
    bio: "Filipino comedian and live performer, featured in the Tanging Ina Nyo Australian Comedy Concert Tour.",
    highlights: "Headlined Tanging Ina Nyo across four Australian cities.",
  },
  {
    name: "Gino Padilla",
    slug: "gino-padilla",
    category: "OPM",
    bio: "Filipino singer and featured performer at Kilig Classics in Melbourne.",
    highlights: "Performed with Joey Albert at Encore Events Centre.",
  },
  {
    name: "Joey Albert",
    slug: "joey-albert",
    category: "OPM",
    bio: "Filipino singer and featured performer at Kilig Classics in Melbourne.",
    highlights: "Performed with Gino Padilla at Encore Events Centre.",
  },
];
export const tour = {
  name: "Tanging Ina Nyo Australian Comedy Concert Tour",
  slug: "tanging-ina-nyo",
  description:
    "Ai-Ai Delas Alas brings Filipino comedy, music and live entertainment to four Australian cities.",
};
const base = "https://events.humanitix.com/";
const dates = [
  {
    city: "Sydney",
    day: 20,
    timezone: "Australia/Sydney",
    venue: "Mounties",
    address: "254 Humphries Rd, Mount Pritchard NSW 2170",
    link: "tanging-ina-nyo-ai-ai-delas-alas-comedy-concert-tour-sydney",
    prices: [
      ["General Admission", 12900],
      ["VIP Meet and Greet", 14900],
    ] as const,
  },
  {
    city: "Canberra",
    day: 21,
    timezone: "Australia/Sydney",
    venue: "Canberra Southern Cross Club Woden",
    address: "92–96 Corinna St, Phillip ACT 2606",
    link: "tanging-ina-nyo-concert-tour-canberra",
    prices: [
      ["General Admission", 12900],
      ["VIP Meet and Greet", 14900],
    ] as const,
  },
  {
    city: "Melbourne",
    day: 27,
    timezone: "Australia/Melbourne",
    venue: "Club Italia Sunshine",
    address: "128/152 Furlong Rd, Sunshine VIC 3020",
    link: "tanging-ina-nyo-concert-tour-melbourne",
    prices: [
      ["General Admission", 12900],
      ["VIP Meet and Greet", 14900],
    ] as const,
  },
  {
    city: "Perth",
    day: 29,
    timezone: "Australia/Perth",
    venue: "The Regal Theatre",
    address: "474 Hay Street, Subiaco WA 6008",
    link: "tanging-ina-nyo-concert-tour-perth",
    prices: [
      ["General Admission", 9500],
      ["Gold", 11500],
      ["VIP Meet and Greet", 13800],
    ] as const,
  },
];
export const productions = [
  {
    slug: "kilig-classics-melbourne",
    title: "Kilig Classics",
    city: "Melbourne",
    venue: "Encore Events Centre",
    address: "80 Derrimut Rd, Hoppers Crossing VIC 3029",
    timezone: "Australia/Melbourne",
    startsAt: new Date("2026-06-11T19:00:00+10:00"),
    endsAt: new Date("2026-06-11T20:30:00+10:00"),
    doorsAt: new Date("2026-06-11T17:30:00+10:00"),
    ticketUrl:
      base + "kilig-classic-with-gino-padilla-and-joey-albert-melbourne",
    artistSlugs: ["gino-padilla", "joey-albert"],
    categorySlug: "live-concert",
    tourSlug: null,
    featured: true,
    prices: [] as readonly (readonly [string, number])[],
    description:
      "An evening celebrating timeless Filipino love songs, classic OPM, romance, nostalgia, and shared memories with Gino Padilla and Joey Albert.",
  },
  ...dates.map((x) => {
    const onDay = (time: string) =>
      DateTime.fromISO("2026-11-" + x.day + "T" + time, {
        zone: x.timezone,
      }).toJSDate();
    return {
      slug: "tanging-ina-nyo-" + x.city.toLowerCase(),
      title: "Tanging Ina Nyo",
      city: x.city,
      venue: x.venue,
      address: x.address,
      timezone: x.timezone,
      startsAt: onDay("19:00"),
      endsAt: onDay("23:59"),
      doorsAt: onDay("17:30"),
      ticketUrl: base + x.link,
      artistSlugs: ["ai-ai-delas-alas"],
      categorySlug: "concert-tour",
      tourSlug: tour.slug,
      featured: true,
      prices: x.prices,
      description:
        "The celebrated Philippine Comedy Queen Ai-Ai Delas Alas brings a night of laughter, music, and live performances to " +
        x.city +
        ".",
    };
  }),
];
