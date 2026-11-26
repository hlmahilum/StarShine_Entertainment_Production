import { EventListing } from "@/components/event-list";
export const metadata = {
  title: "Events",
  alternates: { canonical: "/events" },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <EventListing mode={0} query={await searchParams} />;
}
