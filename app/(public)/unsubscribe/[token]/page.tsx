import { Subscription } from "@/components/subscription";
export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ done?: string }>;
}) {
  return (
    <Subscription
      value={(await params).token}
      subscribe={false}
      done={(await searchParams).done === "1"}
    />
  );
}
