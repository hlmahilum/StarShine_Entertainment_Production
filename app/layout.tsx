import type { Metadata } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/content";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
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
      <body>{children}</body>
    </html>
  );
}
