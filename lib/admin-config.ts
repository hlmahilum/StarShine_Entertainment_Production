import {
  galleryCategories,
  inquiryKinds,
  settingsDefault,
  sponsorCategories,
} from "./content";
export type Field = {
  key: string;
  label: string;
  type?: string;
  options?: readonly string[];
  relation?: string;
  required?: boolean;
};
const field = (
  key: string,
  label: string,
  type = "text",
  required = true,
): Field => ({ key, label, type, required });
const optional = (key: string, label: string, type = "text") =>
  field(key, label, type, false);
const choice = (
  key: string,
  label: string,
  options: readonly string[],
): Field => ({ ...field(key, label, "select"), options });
const relation = (
  key: string,
  label: string,
  source: string,
  type = "relation",
  required = true,
): Field => ({ ...field(key, label, type, required), relation: source });
const published = optional("published", "Published", "checkbox"),
  featured = optional("featured", "Featured", "checkbox"),
  position = optional("position", "Display order", "number");
const slug = field("slug", "URL slug", "slug"),
  name = field("name", "Name"),
  title = field("title", "Title");
const nameSlug = [name, slug];
export const eventStatuses = [
  "SCHEDULED",
  "SOLD_OUT",
  "CANCELLED",
  "POSTPONED",
  "COMPLETED",
  "ARCHIVED",
] as const;
export const inquiryStatuses = ["UNREAD", "READ", "RESOLVED"] as const;
export type Module = {
  label: string;
  model: string;
  fields: Field[];
  columns: string[];
  superOnly?: boolean;
  readonly?: boolean;
  order?: boolean;
  noCreate?: boolean;
  noDelete?: boolean;
};
export const modules: Record<string, Module> = {
  events: {
    label: "Events",
    model: "event",
    columns: ["title", "city", "startsAt", "status", "published"],
    order: true,
    fields: [
      title,
      slug,
      relation("categoryId", "Category", "event-categories"),
      field("description", "Description", "textarea"),
      field("city", "City"),
      field("venue", "Venue"),
      optional("address", "Venue address"),
      field(
        "timezone",
        "Venue time zone (e.g. Australia/Melbourne)",
        "timezone",
      ),
      field("startsAt", "Show start (venue local)", "datetime-local"),
      field("endsAt", "Show end (venue local)", "datetime-local"),
      optional("doorsAt", "Doors open (venue local)", "datetime-local"),
      optional("poster", "Event poster", "image"),
      optional("banner", "Event banner", "image"),
      optional("ticketUrl", "Official ticket URL", "url"),
      relation("artistIds", "Featured artists", "artists", "multi", false),
      relation("tourId", "Concert tour", "tours", "relation", false),
      optional("terms", "Event terms", "textarea"),
      optional("sponsorship", "Sponsorship information", "textarea"),
      choice("status", "Event status", eventStatuses),
      published,
      featured,
      position,
    ],
  },
  "event-categories": {
    label: "Event Categories",
    model: "eventCategory",
    columns: ["name", "slug"],
    fields: nameSlug,
  },
  tours: {
    label: "Concert Tours",
    model: "concertTour",
    columns: ["name", "published"],
    fields: [
      ...nameSlug,
      optional("description", "Description", "textarea"),
      published,
    ],
  },
  tickets: {
    label: "Ticket Categories",
    model: "ticketCategory",
    columns: ["name", "priceCents", "eventId"],
    fields: [
      name,
      relation("eventId", "Event / tour date", "events"),
      field("priceCents", "Price in AUD cents", "number"),
      optional("inclusions", "Ticket inclusions", "textarea"),
      position,
    ],
  },
  artists: {
    label: "Artists",
    model: "artist",
    columns: ["name", "category", "published"],
    fields: [
      ...nameSlug,
      optional("stageName", "Stage name"),
      field("category", "Artist category"),
      field("bio", "Biography", "textarea"),
      optional("highlights", "Career highlights", "textarea"),
      optional("photo", "Profile photograph", "image"),
      optional("cover", "Cover photograph", "image"),
      optional(
        "socialLinks",
        "Verified social URLs (one per line)",
        "textarea",
      ),
      published,
      featured,
      position,
    ],
  },
  gallery: {
    label: "Gallery Albums",
    model: "galleryAlbum",
    columns: ["title", "category", "published"],
    fields: [
      title,
      slug,
      choice("category", "Gallery category", galleryCategories),
      relation("eventId", "Event", "events", "relation", false),
      relation("artistId", "Artist", "artists", "relation", false),
      published,
      position,
    ],
  },
  photos: {
    label: "Gallery Photos",
    model: "galleryImage",
    columns: ["caption", "albumId"],
    order: true,
    fields: [
      relation("albumId", "Album", "gallery"),
      field("url", "Image URL", "image"),
      optional("caption", "Caption"),
      position,
    ],
  },
  videos: {
    label: "Gallery Videos",
    model: "galleryVideo",
    columns: ["caption", "albumId"],
    fields: [
      relation("albumId", "Album", "gallery"),
      field("url", "Video URL", "video"),
      optional("caption", "Caption"),
      position,
    ],
  },
  news: {
    label: "News & Announcements",
    model: "newsPost",
    columns: ["title", "published", "publishedAt"],
    fields: [
      title,
      slug,
      relation("categoryId", "Category", "news-categories"),
      field("summary", "Short description"),
      field(
        "body",
        "Article body (headings, bold, lists and links)",
        "textarea",
      ),
      optional("image", "Featured image", "image"),
      optional("publishedAt", "Publication time (Sydney)", "datetime-local"),
      published,
      featured,
      position,
    ],
  },
  "news-categories": {
    label: "News Categories",
    model: "newsCategory",
    columns: ["name", "slug"],
    fields: nameSlug,
  },
  sponsors: {
    label: "Sponsors & Partners",
    model: "sponsor",
    columns: ["name", "category", "published"],
    order: true,
    fields: [
      name,
      field("category", "Partner category"),
      optional("logo", "Sponsor logo", "image"),
      optional("website", "Website URL", "url"),
      published,
      position,
    ],
  },
  inquiries: {
    label: "Contact Inquiries",
    model: "contactInquiry",
    columns: ["subject", "name", "status", "createdAt"],
    noCreate: true,
    noDelete: true,
    fields: [choice("status", "Inquiry status", inquiryStatuses)],
  },
  "sponsor-inquiries": {
    label: "Sponsorship Inquiries",
    model: "sponsorshipInquiry",
    columns: ["business", "name", "status", "createdAt"],
    noCreate: true,
    noDelete: true,
    fields: [choice("status", "Inquiry status", inquiryStatuses)],
  },
  subscribers: {
    label: "Newsletter Subscribers",
    model: "newsletterSubscriber",
    columns: ["email", "active", "consentedAt"],
    noCreate: true,
    superOnly: true,
    fields: [optional("active", "Subscribed", "checkbox")],
  },
  hero: {
    label: "Hero Slides",
    model: "heroSlide",
    columns: ["title", "published", "position"],
    superOnly: true,
    order: true,
    fields: [
      field("eyebrow", "Eyebrow"),
      title,
      field("description", "Description", "textarea"),
      choice("mediaType", "Media type", ["image", "video"]),
      field("media", "Hero media", "media"),
      field("primaryLabel", "Primary button label"),
      field("primaryUrl", "Primary button URL", "link"),
      field("secondaryLabel", "Secondary button label"),
      field("secondaryUrl", "Secondary button URL", "link"),
      published,
      position,
    ],
  },
  socials: {
    label: "Social Links & Posts",
    model: "socialMediaLink",
    columns: ["label", "kind", "published"],
    superOnly: true,
    fields: [
      field("label", "Label"),
      field("url", "Verified URL", "url"),
      choice("kind", "Link type", ["profile", "post"]),
      published,
      position,
    ],
  },
  users: {
    label: "Administrator Users",
    model: "user",
    columns: ["name", "email", "role", "active"],
    superOnly: true,
    noDelete: true,
    fields: [
      name,
      field("email", "Email address", "email"),
      optional("password", "New password (14+ characters)", "password"),
      choice("role", "Role", ["CONTENT", "SUPER"]),
      optional("active", "Active account", "checkbox"),
    ],
  },
};
export const settingFields = Object.keys(settingsDefault).map((key) => {
  const label =
    key === "seoTitle"
      ? "SEO title"
      : key === "seoDescription"
        ? "SEO description"
        : key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
  if (["gold", "champagne", "background", "surface", "purple"].includes(key))
    return field(key, label, "color");
  if (key === "email") return field(key, label, "email");
  if (["logo", "favicon"].includes(key)) return optional(key, label, "image");
  if (key === "messenger") return optional(key, label, "messenger");
  if (["facebook", "ticketing"].includes(key)) return field(key, label, "url");
  if (
    [
      "privacy",
      "terms",
      "ticketTerms",
      "about",
      "aboutExtra",
      "mission",
      "vision",
      "footer",
      "milestones",
      "description",
    ].includes(key)
  )
    return field(key, label, "textarea");
  return field(key, label);
});
export const inquiryLabels: Record<string, string> = {
  name: "Full name",
  business: "Business",
  email: "Email",
  phone: "Phone",
  kind: "Inquiry type",
  subject: "Subject",
  message: "Message",
  interest: "Sponsor interest",
  preferredEvent: "Preferred event",
  consent: "Privacy consent",
  createdAt: "Received at",
};
export const inquiryChoices = inquiryKinds;
export const sponsorChoices = sponsorCategories;
