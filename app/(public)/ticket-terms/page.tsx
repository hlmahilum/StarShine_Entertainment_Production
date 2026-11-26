import { Banner } from "@/components/ui";
import { settings } from "@/lib/data";
export const metadata = {
  title: "Ticket Terms",
  alternates: { canonical: "/ticket-terms" },
};
export default async function Page() {
  const s = await settings();
  return (
    <>
      <Banner title="Ticket Terms" />
      <section className="wrap section narrow">
        <p className="prose-text">{s.ticketTerms}</p>
        <a className="text-link" href={"mailto:" + s.email}>
          {s.email}
        </a>
      </section>
    </>
  );
}
