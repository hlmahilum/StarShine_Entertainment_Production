import { Banner } from "@/components/ui";
import { settings } from "@/lib/data";
export const metadata = {
  title: "Terms and Conditions",
  alternates: { canonical: "/terms" },
};
export default async function Page() {
  const s = await settings();
  return (
    <>
      <Banner title="Terms and Conditions" />
      <section className="wrap section narrow">
        <p className="prose-text">{s.terms}</p>
        <a className="text-link" href={"mailto:" + s.email}>
          {s.email}
        </a>
      </section>
    </>
  );
}
