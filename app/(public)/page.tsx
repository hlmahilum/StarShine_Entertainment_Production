import Link from "next/link";
import { Facebook, MapPin, Music2, Ticket, Users } from "lucide-react";
import { Hero } from "@/components/hero";
import {
  ArtistCard,
  Empty,
  EventCard,
  Picture,
  SectionTitle,
} from "@/components/ui";
import { InquiryForm } from "@/components/forms";
import {
  eventStatus,
  isUpcoming,
  listArtists,
  listEvents,
  listGallery,
  listNews,
  listSponsors,
  settings,
  slides,
  socials,
} from "@/lib/data";
import { NewsCards, SponsorGrid } from "@/components/collections";
export async function generateMetadata() {
  const s = await settings();
  return {
    title: s.seoTitle,
    description: s.seoDescription,
    alternates: { canonical: "/" },
  };
}
export default async function Home() {
  const [s, hero, events, artists, news, sponsors, gallery, links] =
    await Promise.all([
      settings(),
      slides(),
      listEvents(),
      listArtists(),
      listNews(),
      listSponsors(),
      listGallery(),
      socials(),
    ]);
  const upcoming = events
      .filter((x) => x.featured && isUpcoming(x))
      .slice(0, 4),
    past = events
      .filter((e) => eventStatus(e) === "COMPLETED")
      .sort((a, b) => +b.startsAt - +a.startsAt)
      .slice(0, 4);
  return (
    <>
      <Hero slides={hero} />
      <div className="value-bar">
        <div className="wrap">
          <span>
            <Music2 />
            Filipino Talent
          </span>
          <span>
            <MapPin />
            Australian Stages
          </span>
          <span>
            <Users />
            Live Entertainment
          </span>
          <span>
            <Ticket />
            Official Ticketing
          </span>
        </div>
      </div>
      <section className="wrap section">
        <SectionTitle
          eyebrow="LIVE & UPCOMING"
          title="Your Next Unforgettable Experience"
        >
          <Link className="button outline" href="/events">
            View All Events
          </Link>
        </SectionTitle>
        {upcoming.length ? (
          <div className="event-grid">
            {upcoming.map((e) => (
              <EventCard key={e.slug} event={e} />
            ))}
          </div>
        ) : (
          <Empty>
            New shows will appear here when announced.{" "}
            <Link className="text-link" href="/events/past">
              Explore past events
            </Link>
          </Empty>
        )}
      </section>
      <section className="section section-tint">
        <div className="wrap split">
          <div className="about-image">
            <Picture
              src="/images/backstage.webp"
              alt="View from backstage over a concert audience"
            />
          </div>
          <div>
            <div className="eyebrow">ABOUT STARSHINE</div>
            <h2>{s.aboutTitle}</h2>
            <p>{s.about}</p>
            <p>{s.aboutExtra}</p>
            <Link className="button solid" href="/about">
              Learn More
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <SectionTitle eyebrow="ON STAGE" title="Featured Artists">
          <Link className="button outline" href="/artists">
            All Artists
          </Link>
        </SectionTitle>
        <div className="three-grid">
          {artists
            .filter((a) => a.featured)
            .slice(0, 6)
            .map((a) => (
              <ArtistCard key={a.slug} artist={a} />
            ))}
        </div>
      </section>
      <section className="section section-tint">
        <div className="wrap">
          <SectionTitle
            eyebrow="ACROSS AUSTRALIA"
            title="Concert Tour Locations"
          />
          <div className="city-grid">
            {s.cities
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean)
              .map((city) => (
                <Link
                  key={city}
                  href={"/events?city=" + encodeURIComponent(city)}
                >
                  <MapPin />
                  <h3>{city}</h3>
                </Link>
              ))}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <SectionTitle eyebrow="THE ENCORE" title="Past Events & Highlights">
          <Link href="/events/past" className="button outline">
            Past Events
          </Link>
        </SectionTitle>
        <div className="event-grid">
          {past.map((e) => (
            <EventCard key={e.slug} event={e} />
          ))}
        </div>
        {gallery.length > 0 && (
          <p>
            <Link className="text-link" href="/gallery">
              View Gallery
            </Link>
          </p>
        )}
      </section>
      <section className="section section-tint">
        <div className="wrap">
          <SectionTitle eyebrow="STARSHINE NEWS" title="News & Announcements">
            <Link className="button outline" href="/news">
              All News
            </Link>
          </SectionTitle>
          <NewsCards posts={news.slice(0, 6)} />
        </div>
      </section>
      <section className="wrap section">
        <SectionTitle eyebrow="WORK WITH US" title="Sponsors & Partners">
          <Link className="button outline" href="/sponsors#inquire">
            Become a Sponsor
          </Link>
        </SectionTitle>
        <SponsorGrid sponsors={sponsors} />
      </section>
      <section className="section newsletter" id="newsletter">
        <div className="wrap split">
          <div>
            <div className="eyebrow">THE STARSHINE NEWSLETTER</div>
            <h2>Never Miss a Moment</h2>
            <p>
              Subscribe for concert announcements, artist updates, ticket
              releases and entertainment news.
            </p>
          </div>
          <InquiryForm mode="newsletter" />
        </div>
      </section>
      <section className="wrap section">
        <SectionTitle title="Follow StarShine">
          <a className="button outline" href={s.facebook}>
            <Facebook />
            Follow on Facebook
          </a>
        </SectionTitle>
        {links
          .filter((l) => l.kind === "post")
          .map((l) => (
            <p key={l.id}>
              <a className="text-link" href={l.url}>
                {l.label}
              </a>
            </p>
          ))}
      </section>
    </>
  );
}
