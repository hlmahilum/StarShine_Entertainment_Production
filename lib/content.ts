export const starshineLogo = "/images/starshine-logo.webp";

export const settingsDefault = {
  company: "StarShine Entertainment Production",
  logo: starshineLogo,
  favicon: starshineLogo,
  email: "starshinentertainmentproduction@yahoo.com",
  phone: "+61 404 289 424",
  contact: "Gretchen",
  facebook: "https://www.facebook.com/profile.php?id=61588995087764",
  messenger: "",
  ticketing:
    "https://events.humanitix.com/host/starshine-entertainment-production",
  tagline: "Filipino talent. Australian stages.",
  description:
    "Bringing world-class Filipino entertainment, unforgettable concerts, and extraordinary live experiences to Australia.",
  aboutTitle: "Bringing Filipino Entertainment to the World",
  about:
    "StarShine Entertainment Production connects Filipino artists with audiences across Australia through memorable concerts, live performances, comedy shows, and cultural entertainment experiences.",
  aboutExtra:
    "Our passion is bringing people together through music, laughter, culture, and the shared excitement of live entertainment.",
  mission:
    "To deliver memorable entertainment experiences that celebrate Filipino talent, strengthen cultural connections, and bring communities together.",
  vision:
    "To become a recognized entertainment production brand connecting Filipino artists with audiences across Australia and beyond.",
  cities: "Sydney, Melbourne, Canberra, Perth",
  milestones:
    "Kilig Classics in Melbourne • Tanging Ina Nyo Australian Comedy Concert Tour",
  footer:
    "Live concerts, comedy tours and cultural entertainment that bring Filipino talent to Australian stages.",
  gold: "#D4AF37",
  champagne: "#F5D98B",
  background: "#08080D",
  surface: "#14141C",
  purple: "#6D28D9",
  seoTitle: "Filipino Concerts & Live Entertainment in Australia",
  seoDescription:
    "Discover Filipino concerts, OPM artists, comedy tours and live entertainment across Australia with StarShine Entertainment Production.",
  privacy:
    "We collect the details you submit through our inquiry and newsletter forms to respond to your request or send updates you opt into. Our hosting, database and email service providers process information on our behalf, which may involve overseas processing. Use the newsletter unsubscribe link to stop updates. Contact us to request access or correction, or to raise a privacy complaint. If your complaint remains unresolved, you can contact the Office of the Australian Information Commissioner.",
  terms:
    "Use this website lawfully. Event details may change and updates will be communicated through the relevant event listing or ticket provider. All rights under applicable Australian consumer law apply.",
  ticketTerms:
    "Purchase through the authorised ticketing link on your event page. Check the event listing for venue access, ticket inclusions and admission conditions. If a show is cancelled or significantly changed, refer to your ticket provider and contact StarShine about available remedies. Australian Consumer Law rights apply.",
};
export const defaultHero = {
  eyebrow: "STARSHINE ENTERTAINMENT PRODUCTION",
  title: "Where Stars Shine and Music Comes Alive",
  description: settingsDefault.description,
  media: "/images/arena.webp",
  mediaType: "image",
  primaryLabel: "Explore Upcoming Events",
  primaryUrl: "/events/upcoming",
  secondaryLabel: "Buy Tickets",
  secondaryUrl: settingsDefault.ticketing,
};
export const categories = [
  "Live Concert",
  "Comedy Show",
  "Concert Tour",
  "Cultural Event",
  "Special Event",
  "Meet and Greet",
];
export const newsCategories = [
  "Event Announcements",
  "Upcoming Concerts",
  "Artist Updates",
  "Ticket Announcements",
  "Press Releases",
  "Entertainment News",
];
export const galleryCategories = [
  "Concert Highlights",
  "Comedy Shows",
  "Meet and Greet",
  "Behind the Scenes",
  "Artist Performances",
  "Audience Moments",
  "Promotional Videos",
];
export const sponsorCategories = [
  "Major Sponsors",
  "Event Partners",
  "Media Partners",
  "Community Partners",
];
export const inquiryKinds = [
  "General Inquiry",
  "Ticket Inquiry",
  "Sponsorship",
  "Artist Booking",
  "Event Partnership",
  "Media Inquiry",
];
export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
