import { siteUrl } from "@/lib/content";
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/subscribe/", "/unsubscribe/"],
      },
    ],
    sitemap: new URL("/sitemap.xml", siteUrl()).href,
  };
}
