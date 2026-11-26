import { EventListing } from "@/components/event-list";
export const metadata = {
  title: "Concert Tours",
  alternates: { canonical: "/events/tours" },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <EventListing mode={3} query={await searchParams} />;
}
