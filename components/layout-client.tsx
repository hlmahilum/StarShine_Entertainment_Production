"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  ChevronDown,
  Menu,
  MessageCircle,
  Ticket,
  X,
} from "lucide-react";
export const nav = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Events", "/events"],
  ["Artists", "/artists"],
  ["Gallery", "/gallery"],
  ["News & Updates", "/news"],
  ["Sponsors & Partners", "/sponsors"],
  ["Contact Us", "/contact"],
];
export function Header({
  brand,
  company,
  ticketing,
}: {
  brand: React.ReactNode;
  company: string;
  ticketing: string;
}) {
  const [open, setOpen] = useState(false),
    [events, setEvents] = useState(false),
    [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 20);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const close = () => {
    setOpen(false);
    setEvents(false);
  };
  return (
    <header
      className={
        "header " + (scrolled || open || path !== "/" ? "header-dark" : "")
      }
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      <div className="wrap header-inner">
        <Link href="/" className="brand" onClick={close}>
          <span className="header-brand-logo" aria-hidden="true">
            {brand}
          </span>
          <strong className="header-brand-name">{company}</strong>
        </Link>
        <button
          type="button"
          className="menu-toggle icon-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-nav"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="site-nav"
          aria-label="Main navigation"
          className={open ? "nav nav-open" : "nav"}
        >
          {nav.map(([label, href]) => (
            <div className="nav-item" key={href}>
              <Link
                href={href}
                onClick={close}
                aria-current={path === href ? "page" : undefined}
              >
                {label}
              </Link>
              {href === "/events" && (
                <>
                  <button
                    className="nav-chevron"
                    type="button"
                    aria-label="Event navigation"
                    aria-expanded={events}
                    onClick={() => setEvents(!events)}
                  >
                    <ChevronDown size={14} />
                  </button>
                  {events && (
                    <div className="event-menu">
                      <Link href="/events/upcoming" onClick={close}>
                        Upcoming Events
                      </Link>
                      <Link href="/events/past" onClick={close}>
                        Past Events
                      </Link>
                      <Link href="/events/tours" onClick={close}>
                        Concert Tours
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
          <a href={ticketing} className="button solid nav-tickets">
            <Ticket />
            Buy Tickets
          </a>
        </nav>
      </div>
    </header>
  );
}
export function Floating({ messenger }: { messenger: string }) {
  const [top, setTop] = useState(false);
  useEffect(() => {
    const update = () => setTop(window.scrollY > 650);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div className="floating">
      {messenger && (
        <a className="icon-button" href={messenger} aria-label="Open Messenger">
          <MessageCircle />
        </a>
      )}
      {top && (
        <button
          className="icon-button"
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArrowUp />
        </button>
      )}
    </div>
  );
}
