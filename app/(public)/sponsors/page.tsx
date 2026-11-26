import { Banner, SectionTitle } from "@/components/ui";
import { SponsorGrid } from "@/components/collections";
import { InquiryForm } from "@/components/forms";
import { isUpcoming, listEvents, listSponsors } from "@/lib/data";
export const metadata = {
  title: "Sponsors & Partners",
  alternates: { canonical: "/sponsors" },
};
export default async function Sponsors() {
  const [s, e] = await Promise.all([listSponsors(), listEvents()]);
  return (
    <>
      <Banner
        eyebrow="PARTNER WITH US"
        title="Sponsors & Partners"
        text="Connect your brand with Filipino-Australian audiences through live entertainment."
      />
      <section className="wrap section">
        <SectionTitle title="Partnership Opportunities" />
        <div className="three-grid">
          {[
            [
              "Event Sponsorship",
              "Explore branding opportunities around concerts and comedy tours, from promotion to the experience at the venue.",
            ],
            [
              "Media Partnerships",
              "Work with us on event coverage, interviews and announcements.",
            ],
            [
              "Community Partnerships",
              "Help bring live Filipino entertainment to local audiences through community collaboration.",
            ],
          ].map(([title, text]) => (
            <article className="panel padding" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      {s.length > 0 && (
        <section className="wrap section">
          <SectionTitle title="Our Partners" />
          <SponsorGrid sponsors={s} />
        </section>
      )}
      <section id="inquire" className="section newsletter">
        <div className="wrap split">
          <div>
            <h2>Become a Sponsor</h2>
            <p>
              Tell us about your business and the show or partnership you’re
              interested in.
            </p>
          </div>
          <InquiryForm
            mode="sponsorship"
            events={e.filter(isUpcoming).map((x) => x.title + " · " + x.city)}
          />
        </div>
      </section>
    </>
  );
}
