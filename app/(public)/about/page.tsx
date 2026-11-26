import Link from "next/link";
import { Banner, EventCard, Picture, SectionTitle } from "@/components/ui";
import { eventStatus, listEvents, settings } from "@/lib/data";
export const metadata = {
  title: "About Us",
  alternates: { canonical: "/about" },
};
export default async function About() {
  const [s, events] = await Promise.all([settings(), listEvents()]);
  return (
    <>
      <Banner eyebrow="OUR STORY" title="About StarShine" text={s.tagline} />
      <section className="wrap section split">
        <div className="about-image">
          <Picture
            src="/images/backstage.webp"
            alt="View from backstage over a concert audience"
          />
        </div>
        <div>
          <h2>{s.aboutTitle}</h2>
          <p>{s.about}</p>
          <p>{s.aboutExtra}</p>
        </div>
      </section>
      <section className="section section-tint">
        <div className="wrap three-grid">
          {[
            ["Mission", s.mission],
            ["Vision", s.vision],
            [
              "Core Values",
              "Celebrate Filipino talent, welcome communities, and create memorable live experiences.",
            ],
          ].map(([title, copy]) => (
            <article className="panel padding" key={title}>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap section split">
        <div>
          <h2>Production & Promotion</h2>
          <p>
            Concert production, live comedy tours, cultural entertainment and
            special events across Australia.
          </p>
          <p>
            We work with artists, venues, sponsors and community partners to
            bring live shows to Filipino-Australian audiences.
          </p>
          <Link className="button outline" href="/sponsors">
            Partnership Opportunities
          </Link>
        </div>
        <div>
          <h2>Milestones</h2>
          <p className="prose-text">{s.milestones}</p>
          <p>
            Our productions create space for audiences to share Filipino music,
            humour and culture.
          </p>
        </div>
      </section>
      <section className="wrap section">
        <SectionTitle title="Previous Productions" />
        <div className="event-grid">
          {events
            .filter((e) => eventStatus(e) === "COMPLETED")
            .slice(0, 4)
            .map((e) => (
              <EventCard key={e.slug} event={e} />
            ))}
        </div>
      </section>
    </>
  );
}
