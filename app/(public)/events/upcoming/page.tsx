import { EventListing } from "@/components/event-list";
export const metadata = {
  title: "Upcoming Events",
  alternates: { canonical: "/events/upcoming" },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <EventListing mode={1} query={await searchParams} />;
}
