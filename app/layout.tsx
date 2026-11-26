import type { Metadata } from "next";
import "./globals.css";
import { siteUrl, starshineLogo } from "@/lib/content";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  icons: { icon: { url: starshineLogo, type: "image/webp" } },
  title: {
    default: "StarShine Entertainment Production",
    template: "%s | StarShine",
  },
  description:
    "Filipino concerts, OPM, comedy tours and live entertainment across Australia.",
  openGraph: {
    type: "website",
    locale: "en_AU",
    images: ["/images/arena.webp"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      {/* Browser extensions can add body attributes before React hydrates. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
