import Link from "next/link";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/permissions";
import { db } from "@/lib/prisma";
import { DateTime } from "luxon";
export default async function Dashboard() {
  const user = await requireAdmin(),
    now = new Date();
  const published = { published: true, status: { not: "ARCHIVED" as const } };
  const upcoming = {
    ...published,
    status: { in: ["SCHEDULED" as const, "SOLD_OUT" as const] },
    endsAt: { gt: now },
  };
  const [
    total,
    next,
    past,
    artists,
    news,
    contacts,
    sponsors,
    subscribers,
    schedule,
    unreadContacts,
    unreadSponsors,
    activity,
  ] = await Promise.all([
    db.event.count({ where: { status: { not: "ARCHIVED" } } }),
    db.event.count({ where: upcoming }),
    db.event.count({
      where: {
        ...published,
        OR: [
          { status: "COMPLETED" },
          { endsAt: { lte: now }, status: { in: ["SCHEDULED", "SOLD_OUT"] } },
        ],
      },
    }),
    db.artist.count({ where: { featured: true, published: true } }),
    db.newsPost.count({
      where: { published: true, publishedAt: { lte: now } },
    }),
    db.contactInquiry.count(),
    db.sponsorshipInquiry.count(),
    user.role === "SUPER"
      ? db.newsletterSubscriber.count({ where: { active: true } })
      : Promise.resolve(null),
    db.event.findMany({
      where: upcoming,
      orderBy: { startsAt: "asc" },
      take: 6,
    }),
    db.contactInquiry.count({ where: { status: "UNREAD" } }),
    db.sponsorshipInquiry.count({ where: { status: "UNREAD" } }),
    db.auditLog.findMany({
      where: user.role === "SUPER" ? {} : { userId: user.id },
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true } } },
    }),
  ]);
  const counts = [
    ["Total Events", total, "events"],
    ["Upcoming Events", next, "events"],
    ["Completed Events", past, "events"],
    ["Featured Artists", artists, "artists"],
    ["Published News", news, "news"],
    ["Contact Inquiries", contacts, "inquiries"],
    ["Sponsorship Inquiries", sponsors, "sponsor-inquiries"],
    ["Newsletter Subscribers", subscribers, "subscribers"],
  ] as const;
  return (
    <AdminShell role={user.role} name={user.name}>
      <div className="stack">
        <h1>Dashboard</h1>
        <div className="admin-grid">
          {counts
            .filter((x) => x[1] !== null)
            .map(([label, count, href]) => (
              <Link
                key={label}
                className="panel padding"
                href={"/admin/" + href}
              >
                <strong>{count}</strong>
                {label}
              </Link>
            ))}
        </div>
        <section className="panel padding stack">
          <h2>Upcoming Schedule</h2>
          {schedule.length ? (
            schedule.map((e) => (
              <Link
                className="text-link"
                key={e.id}
                href={"/admin/events?edit=" + e.id}
              >
                {e.title} · {e.city} ·{" "}
                {DateTime.fromJSDate(e.startsAt, { zone: e.timezone }).toFormat(
                  "d LLL yyyy, h:mm a",
                )}
              </Link>
            ))
          ) : (
            <p>No upcoming events.</p>
          )}
        </section>
        <section className="panel padding stack">
          <h2>Inquiry Summary</h2>
          <Link className="text-link" href="/admin/inquiries">Unread contact inquiries ({unreadContacts})</Link>
          <Link className="text-link" href="/admin/sponsor-inquiries">Unread sponsorship inquiries ({unreadSponsors})</Link>
        </section>
        <section className="panel padding stack">
          <h2>Recent Activity</h2>
          {activity.length ? (
            activity.map((a) => (
              <div className="admin-row" key={a.id}>
                <span>
                  {a.action.toLowerCase()} · {a.entity} ·{" "}
                  {a.user?.name || "Former administrator"}
                </span>
                <time>
                  {a.createdAt.toLocaleDateString("en-AU", {
                    timeZone: "Australia/Sydney",
                  })}
                </time>
              </div>
            ))
          ) : (
            <p>Changes will appear here after administrators edit records.</p>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
