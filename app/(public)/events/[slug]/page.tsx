import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin, Ticket } from "lucide-react";
import {
  Banner,
  EventCard,
  Picture,
  SectionTitle,
  Structured,
} from "@/components/ui";
import { Countdown, MediaGrid, Share } from "@/components/media";
import {
  artistNames,
  canBook,
  eventDate,
  eventStatus,
  listEvents,
  listGallery,
  money,
  settings,
} from "@/lib/data";
import { siteUrl } from "@/lib/content";
type Props = { params: Promise<{ slug: string }> };
async function find(slug: string) {
  return (await listEvents()).find((x) => x.slug === slug);
}
export async function generateMetadata({ params }: Props) {
  const e = await find((await params).slug);
  if (!e) return {};
  return {
    title: e.title + " · " + e.city,
    description: e.description,
    alternates: { canonical: "/events/" + e.slug },
    openGraph: {
      title: e.title + " in " + e.city,
      description: e.description,
      images: [e.banner || e.poster || "/images/arena.webp"],
    },
  };
}
export default async function EventDetail({ params }: Props) {
  const e = await find((await params).slug);
  if (!e) notFound();
  const [events, albums, s] = await Promise.all([
    listEvents(),
    listGallery(),
    settings(),
  ]);
  const date = eventDate(e),
    status = eventStatus(e),
    url = new URL("/events/" + e.slug, siteUrl()).href,
    book = canBook(e);
  const related = events
    .filter(
      (x) =>
        x.slug !== e.slug &&
        (x.category.slug === e.category.slug || x.city === e.city),
    )
    .slice(0, 4);
  const media = albums.filter((a) => a.eventId === e.id);
  const eventSchemaStatus =
    status === "CANCELLED"
      ? "EventCancelled"
      : status === "POSTPONED"
        ? "EventPostponed"
        : "EventScheduled";
  return (
    <>
      <Structured
        data={{
          "@context": "https://schema.org",
          "@type": "Event",
          name: e.title,
          startDate: date.toISO(),
          endDate: eventDate(e, e.endsAt).toISO(),
          eventStatus: "https://schema.org/" + eventSchemaStatus,
          description: e.description,
          image: e.poster || e.banner || undefined,
          location: {
            "@type": "Place",
            name: e.venue,
            address: e.address || e.city,
          },
          organizer: {
            "@type": "Organization",
            name: s.company,
            url: siteUrl(),
          },
          performer: e.artists
            .filter((a) => a.artist.published)
            .map((a) => ({ "@type": "Person", name: a.artist.name })),
          offers: book
            ? e.tickets.map((t) => ({
                "@type": "Offer",
                name: t.name,
                price: t.priceCents / 100,
                priceCurrency: "AUD",
                url: e.ticketUrl,
              }))
            : undefined,
        }}
      />
      <Banner
        eyebrow={e.category.name + " / " + e.city}
        title={e.title}
        text={artistNames(e)}
        image={e.banner || undefined}
      />
      <section className="wrap section details-grid">
        <div className="stack">
          {e.poster && (
            <div className="detail-art">
              <Picture src={e.poster} alt={e.title + " event poster"} />
            </div>
          )}
          <div>
            <div className="eyebrow">{status.replaceAll("_", " ")}</div>
            <h2>About the Show</h2>
          </div>
          <p className="prose-text">{e.description}</p>
          <div className="detail-meta">
            <span>
              <CalendarDays />
              {date.toFormat("cccc, d MMMM yyyy")}
            </span>
            <span>
              <Clock />
              Show starts {date.toFormat("h:mm a ZZZZ")}
              {e.doorsAt
                ? " · Doors " + eventDate(e, e.doorsAt).toFormat("h:mm a")
                : ""}
            </span>
            <span>
              <MapPin />
              {e.venue} · {e.address || e.city}
            </span>
            <a
              className="text-link"
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(e.venue + " " + (e.address || e.city))
              }
            >
              Open Google Maps
            </a>
          </div>
          {e.artists.some((a) => a.artist.published) && (
            <div>
              <h3>Featured Artists</h3>
              {e.artists
                .filter((a) => a.artist.published)
                .map((a) => (
                  <p key={a.artist.slug}>
                    <Link
                      className="text-link"
                      href={"/artists/" + a.artist.slug}
                    >
                      {a.artist.name}
                    </Link>
                  </p>
                ))}
            </div>
          )}
          <div>
            <h3>Sponsorship</h3>
            {e.sponsorship && <p className="prose-text">{e.sponsorship}</p>}
            <Link className="text-link" href="/sponsors#inquire">
              Make an inquiry
            </Link>
          </div>
          <div>
            <h3>Event Terms</h3>
            {e.terms && <p className="prose-text">{e.terms}</p>}
            <Link className="text-link" href="/ticket-terms">
              Read our ticket terms
            </Link>
          </div>
          <Share url={url} title={e.title} />
        </div>
        <aside className="panel padding stack">
          <h3>Tickets</h3>
          {book && <Countdown date={e.startsAt.toISOString()} />}
          {e.tickets.map((t) => (
            <div className="ticket-row" key={t.name}>
              <div>
                {t.name}
                {t.inclusions && <small>{t.inclusions}</small>}
              </div>
              <strong>{money(t.priceCents)} AUD</strong>
            </div>
          ))}
          {book ? (
            <a className="button solid" href={e.ticketUrl}>
              <Ticket />
              Buy Tickets
            </a>
          ) : (
            <p>Online tickets are unavailable for this event.</p>
          )}
          {!book && e.ticketUrl && status === "COMPLETED" && (
            <a className="text-link" href={e.ticketUrl}>
              Original Event Listing
            </a>
          )}
        </aside>
      </section>
      {media.length > 0 && (
        <section className="wrap section">
          <SectionTitle title="Event Gallery" />
          {media.map((a) => (
            <div key={a.id} className="stack">
              <h3>{a.title}</h3>
              <Link
                className="text-link"
                href={"/gallery?event=" + e.slug + "#" + a.slug}
              >
                View Gallery
              </Link>
              <MediaGrid images={a.images} videos={a.videos} />
            </div>
          ))}
        </section>
      )}
      {related.length > 0 && (
        <section className="wrap section">
          <SectionTitle title="Related Events" />
          <div className="event-grid">
            {related.map((x) => (
              <EventCard key={x.slug} event={x} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
