import Link from "next/link";
import {
  Camera,
  Clapperboard,
  House,
  Mail,
  Mic2,
  Newspaper,
  Settings,
  Ticket,
  Users,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { modules } from "@/lib/admin-config";
import type { Role } from "@/generated/prisma/client";
const sections = [
  {
    label: "Events",
    icon: Ticket,
    items: ["events", "tours", "tickets", "event-categories"],
  },
  { label: "Artists", icon: Mic2, items: ["artists"] },
  {
    label: "Media Gallery",
    icon: Camera,
    items: ["gallery", "photos", "videos"],
  },
  { label: "News", icon: Newspaper, items: ["news", "news-categories"] },
  { label: "Sponsors", icon: Clapperboard, items: ["sponsors"] },
  {
    label: "Inquiries",
    icon: Mail,
    items: ["inquiries", "sponsor-inquiries", "subscribers"],
  },
  {
    label: "Website Settings",
    icon: Settings,
    items: ["settings", "hero", "socials"],
  },
  { label: "Users", icon: Users, items: ["users"] },
];
export function AdminShell({
  role,
  name,
  children,
}: {
  role: Role;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div className="admin-shell">
      <aside className="admin-nav" aria-label="Administration">
        <Link className="eyebrow" href="/admin/dashboard">
          StarShine Admin
        </Link>
        <Link href="/admin/dashboard">
          <House size={16} />
          Overview
        </Link>
        {sections.map((group) => {
          const items = group.items.filter(
            (key) =>
              role === "SUPER" ||
              (key !== "settings" && !modules[key]?.superOnly),
          );
          if (!items.length) return null;
          const Icon = group.icon;
          return items.length === 1 ? (
            <Link key={group.label} href={"/admin/" + items[0]}>
              <Icon size={16} />
              {modules[items[0]].label}
            </Link>
          ) : (
            <details open key={group.label} className="admin-group">
              <summary>
                <Icon size={15} /> {group.label}
              </summary>
              {items.map((key) => (
                <Link key={key} href={"/admin/" + key}>
                  {modules[key]?.label || "Website Settings"}
                </Link>
              ))}
            </details>
          );
        })}
      </aside>
      <main className="admin-main">
        <div className="admin-top">
          <span>
            {name} ·{" "}
            {role === "SUPER" ? "Super Administrator" : "Content Administrator"}
          </span>
          <div className="actions">
            <Link href="/" className="button outline">
              View Website
            </Link>
            <form action={logout}>
              <button type="submit" className="button outline">
                Sign Out
              </button>
            </form>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
