import { Banner } from "@/components/ui";
import { settings } from "@/lib/data";
export const metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy" },
};
export default async function Page() {
  const s = await settings();
  return (
    <>
      <Banner title="Privacy Policy" />
      <section className="wrap section narrow">
        <p className="prose-text">{s.privacy}</p>
        <a className="text-link" href={"mailto:" + s.email}>
          {s.email}
        </a>
      </section>
    </>
  );
}
