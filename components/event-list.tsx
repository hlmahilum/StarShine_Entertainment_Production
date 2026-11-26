import Link from "next/link";
import { Banner, Empty, EventCard, SectionTitle } from "./ui";
import {
  artistNames,
  eventDate,
  eventStatus,
  isUpcoming,
  listEvents,
} from "@/lib/data";
const tabs = [
  ["All Events", "/events"],
  ["Upcoming Events", "/events/upcoming"],
  ["Past Events", "/events/past"],
  ["Concert Tours", "/events/tours"],
];
const filterKeys = ["q", "city", "category", "status", "year"];
type Query = Record<string, string | string[] | undefined>;
export async function EventListing({
  mode,
  query,
}: {
  mode: number;
  query: Query;
}) {
  const all = await listEvents(),
    [title, path] = tabs[mode];
  const value = (key: string) =>
    typeof query[key] === "string" ? query[key] : "";
  const q = value("q")?.trim().toLowerCase() || "";
  const records = all.filter(
    (e) =>
      mode === 0 ||
      (mode === 1 && isUpcoming(e)) ||
      (mode === 2 && eventStatus(e) === "COMPLETED") ||
      (mode === 3 && e.tourDate?.tour.published),
  );
  const match = records.filter(
    (e) =>
      (!q ||
        [e.title, e.city, artistNames(e)].some((s) =>
          s.toLowerCase().includes(q),
        )) &&
      (!value("city") || e.city === value("city")) &&
      (!value("category") || e.category.name === value("category")) &&
      (!value("year") || String(eventDate(e).year) === value("year")) &&
      (!value("status") || eventStatus(e) === value("status")),
  );
  if (mode === 2) match.sort((a, b) => +b.startsAt - +a.startsAt);
  const featured =
    mode === 0 && !filterKeys.some(value)
      ? match.filter((event) => event.featured && isUpcoming(event)).slice(0, 4)
      : [];
  const featuredSlugs = new Set(featured.map((event) => event.slug));
  const listing = match.filter((event) => !featuredSlugs.has(event.slug));
  const size = 12,
    pages = Math.max(1, Math.ceil(listing.length / size)),
    page = Math.max(
      1,
      Math.min(pages, parseInt(value("page") || "1", 10) || 1),
    );
  const pageUrl = (target: number) => {
    const params = new URLSearchParams();
    for (const key of filterKeys) {
      const val = value(key);
      if (val) params.set(key, val);
    }
    params.set("page", String(target));
    return path + "?" + params;
  };
  const tours = Array.from(
    new Map(
      records.flatMap((e) =>
        e.tourDate?.tour.published
          ? [[e.tourDate.tour.slug, e.tourDate.tour] as const]
          : [],
      ),
    ).values(),
  );
  return (
    <>
      <Banner
        eyebrow="LIVE ENTERTAINMENT"
        title={title}
        text="Find Filipino concerts, comedy shows and cultural events across Australia."
      />
      <section className="wrap section">
        <nav className="subnav" aria-label="Event listings">
          {tabs.map(([label, url], i) => (
            <Link
              className="button outline"
              key={url}
              href={url}
              aria-current={mode === i ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        {mode === 3 &&
          tours.map((tour) => (
            <section className="panel padding sponsor-section" key={tour.slug}>
              <h3>{tour.name}</h3>
              <p>{tour.description}</p>
            </section>
          ))}
        <form className="filter" action={path}>
          <label>
            Search
            <input
              name="q"
              placeholder="Event or artist name"
              defaultValue={value("q")}
              maxLength={120}
            />
          </label>
          {(
            [
              ["city", "City", records.map((e) => e.city)],
              ["category", "Category", records.map((e) => e.category.name)],
              ["status", "Status", records.map((e) => eventStatus(e))],
              ["year", "Year", records.map((e) => String(eventDate(e).year))],
            ] as const
          ).map(([key, label, options]) => (
            <label key={key}>
              {label}
              <select name={key} defaultValue={value(key) || ""}>
                <option value="">All</option>
                {Array.from(new Set(options))
                  .sort()
                  .map((o) => (
                    <option key={o} value={o}>
                      {key === "status"
                        ? o.toLowerCase().replaceAll("_", " ")
                        : o}
                    </option>
                  ))}
              </select>
            </label>
          ))}
          <button className="button solid" type="submit">
            Filter Events
          </button>
        </form>
        {page === 1 && featured.length > 0 && (
          <section className="mb-10">
            <SectionTitle title="Featured & Upcoming" />
            <div className="event-grid">
              {featured.map((event) => (
                <EventCard key={event.slug} event={event} />
              ))}
            </div>
          </section>
        )}
        {page === 1 && featured.length > 0 && listing.length > 0 && (
          <SectionTitle title="More Events" />
        )}
        {listing.length > 0 && (
          <div className="event-grid">
            {listing.slice((page - 1) * size, page * size).map((e) => (
              <EventCard key={e.slug} event={e} />
            ))}
          </div>
        )}
        {match.length === 0 && (
          <Empty>
            No events match this selection.{" "}
            <Link className="text-link" href={path}>
              Clear filters
            </Link>
          </Empty>
        )}
        {pages > 1 && (
          <nav className="pagination" aria-label="Event pages">
            {page > 1 && (
              <Link className="button outline" href={pageUrl(page - 1)}>
                Previous
              </Link>
            )}
            <span>
              Page {page} of {pages}
            </span>
            {page < pages && (
              <Link className="button outline" href={pageUrl(page + 1)}>
                Next
              </Link>
            )}
          </nav>
        )}
      </section>
    </>
  );
}
