import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarDays, MapPin, Mic2, Ticket } from "lucide-react";
import {
  artistNames,
  canBook,
  eventDate,
  eventStatus,
  money,
  type PublicEvent,
} from "@/lib/data";
export function Picture({
  src,
  alt = "",
  className = "",
  sizes = "(max-width: 720px) 100vw, 50vw",
  priority = false,
}: {
  src: string;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={src || "/images/arena.webp"}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      preload={priority}
      unoptimized={
        src.startsWith("https://") &&
        !/^https:\/\/(res\.cloudinary\.com|images\.humanitix\.com)\//.test(src)
      }
    />
  );
}
export function SectionTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
export function Banner({
  eyebrow,
  title,
  text,
  image,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  image?: string;
}) {
  return (
    <section className="banner">
      <div className="banner-picture">
        <Picture src={image || "/images/arena.webp"} sizes="100vw" />
      </div>
      <div className="wrap">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
export function EventCard({ event }: { event: PublicEvent }) {
  const date = eventDate(event),
    status = eventStatus(event),
    prices = event.tickets.map((x) => x.priceCents);
  return (
    <article className="event-card">
      <Link
        href={"/events/" + event.slug}
        className={"event-art " + (!event.poster ? "event-art-generic" : "")}
        aria-label={event.title + " in " + event.city}
      >
        <Picture
          src={event.poster || event.banner}
          alt={event.poster ? event.title + " event poster" : ""}
          sizes="(max-width:600px) 100vw, (max-width:1050px) 50vw, 25vw"
        />
        <span className="date-stamp">
          <strong>{date.toFormat("dd")}</strong>
          {date.toFormat("MMM")}
        </span>
        {!event.poster && (
          <span className="poster-type">
            <span>{event.category.name}</span>
            <b>{event.title}</b>
            <small>{event.city}</small>
          </span>
        )}
      </Link>
      <div className="event-body">
        <div className="card-label">
          <span>{event.category.name}</span>
          <span>{status.replaceAll("_", " ").toLowerCase()}</span>
        </div>
        <h3>
          <Link href={"/events/" + event.slug}>{event.title}</Link>
        </h3>
        <p>{artistNames(event)}</p>
        <div className="event-meta">
          <span>
            <CalendarDays />
            {date.toFormat("ccc, d MMM yyyy")}
          </span>
          <span>
            <MapPin />
            {event.city} · {event.venue}
          </span>
        </div>
        {prices.length > 0 && (
          <div className="price">From {money(Math.min(...prices))} AUD</div>
        )}
        <div className="actions">
          <Link className="button outline" href={"/events/" + event.slug}>
            View Details
          </Link>
          {canBook(event) && (
            <a className="button solid" href={event.ticketUrl}>
              <Ticket />
              Buy Tickets
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
export function ArtistCard({
  artist,
}: {
  artist: {
    slug: string;
    name: string;
    category: string;
    bio: string;
    photo: string;
  };
}) {
  return (
    <article className="panel artist-card">
      <Link
        href={"/artists/" + artist.slug}
        className="artist-image"
        aria-label={artist.name}
      >
        {artist.photo ? (
          <Picture src={artist.photo} alt={artist.name} />
        ) : (
          <Mic2 aria-hidden size={56} />
        )}
      </Link>
      <div>
        <div className="eyebrow">{artist.category}</div>
        <h3>{artist.name}</h3>
        <p>{artist.bio}</p>
        <Link className="text-link" href={"/artists/" + artist.slug}>
          View Profile
        </Link>
      </div>
    </article>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function Structured({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
