import { Facebook, Mail, Phone } from "lucide-react";
import { Banner } from "@/components/ui";
import { InquiryForm } from "@/components/forms";
import { settings } from "@/lib/data";
export const metadata = {
  title: "Contact Us",
  alternates: { canonical: "/contact" },
};
export default async function Contact() {
  const s = await settings();
  return (
    <>
      <Banner
        title="Contact Us"
        text="Get in touch about tickets, bookings, partnerships or media inquiries."
      />
      <section className="wrap section details-grid">
        <div className="panel padding">
          <InquiryForm mode="contact" />
        </div>
        <aside className="panel padding stack">
          <h3>{s.company}</h3>
          <span>{s.contact}</span>
          <a
            className="button outline"
            href={"tel:" + s.phone.replace(/[^+0-9]/g, "")}
          >
            <Phone />
            {s.phone}
          </a>
          <a className="text-link" href={"mailto:" + s.email}>
            <Mail size={18} />
            {s.email}
          </a>
          <a className="button outline" href={s.facebook}>
            <Facebook />
            StarShine on Facebook
          </a>
        </aside>
      </section>
    </>
  );
}
