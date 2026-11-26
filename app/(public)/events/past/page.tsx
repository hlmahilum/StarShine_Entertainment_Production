import { EventListing } from "@/components/event-list";
export const metadata = {
  title: "Past Events",
  alternates: { canonical: "/events/past" },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <EventListing mode={2} query={await searchParams} />;
}
