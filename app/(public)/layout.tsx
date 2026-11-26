import Link from "next/link";
import { Facebook, Sparkles } from "lucide-react";
import { Floating, Header } from "@/components/layout-client";
import { Picture, Structured } from "@/components/ui";
import { settings, socials } from "@/lib/data";
import { siteUrl } from "@/lib/content";
import type { CSSProperties, ReactNode } from "react";
export async function generateMetadata() {
  const s = await settings();
  return { icons: s.favicon ? { icon: s.favicon } : undefined };
}
export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [s, links] = await Promise.all([settings(), socials()]);
  const brand = s.logo ? (
    <span className="brand-image">
      <Picture src={s.logo} alt={s.company} sizes="160px" />
    </span>
  ) : (
    <>
      <span className="brand-mark">
        <Sparkles size={26} />
      </span>
      <span className="brand-text">
        <b>STARSHINE</b>
        <small>ENTERTAINMENT PRODUCTION</small>
      </span>
    </>
  );
  const styles = {
    "--gold": s.gold,
    "--champagne": s.champagne,
    "--bg": s.background,
    "--surface": s.surface,
    "--purple": s.purple,
  } as CSSProperties;
  return (
    <div className="public-site" style={styles}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header brand={brand} ticketing={s.ticketing} />
      <Structured
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: s.company,
          url: siteUrl(),
          email: s.email,
          telephone: s.phone,
          sameAs: [
            s.facebook,
            ...links.filter((x) => x.kind === "profile").map((x) => x.url),
          ],
        }}
      />
      <main id="main">{children}</main>
      <footer>
        <div className="wrap footer-grid">
          <div>
            <Link href="/" className="brand">
              {brand}
            </Link>
            <p>{s.footer}</p>
            <a
              className="icon-button"
              href={s.facebook}
              aria-label="StarShine on Facebook"
            >
              <Facebook size={17} />
            </a>
          </div>
          <div>
            <h3>Explore</h3>
            <Link href="/about">About Us</Link>
            <Link href="/artists">Artists</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/news">News & Updates</Link>
          </div>
          <div>
            <h3>Live Events</h3>
            <Link href="/events/upcoming">Upcoming Events</Link>
            <Link href="/events/past">Past Events</Link>
            <Link href="/events/tours">Concert Tours</Link>
            <Link href="/sponsors">Become a Sponsor</Link>
          </div>
          <div>
            <h3>Get in Touch</h3>
            <span>{s.contact}</span>
            <a href={"tel:" + s.phone.replace(/[^+0-9]/g, "")}>{s.phone}</a>
            <a href={"mailto:" + s.email}>{s.email}</a>
            <Link href="/contact">Contact Us</Link>
            {links
              .filter((l) => l.kind === "profile")
              .map((l) => (
                <a key={l.id} href={l.url}>
                  {l.label}
                </a>
              ))}
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>
            © {new Date().getFullYear()} {s.company}
          </span>
          <div>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms and Conditions</Link>
            <Link href="/ticket-terms">Ticket Terms</Link>
          </div>
        </div>
      </footer>
      <Floating messenger={s.messenger} />
    </div>
  );
}
