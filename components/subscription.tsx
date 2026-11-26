import { notFound, redirect } from "next/navigation";
import { db, hasDatabase } from "@/lib/prisma";
import { validSubscription } from "@/lib/newsletter";
import { randomUUID } from "node:crypto";
import { Banner } from "./ui";
async function lookup(value: string, purpose: string) {
  const [id, token, extra] = value.split(".");
  if (
    extra ||
    !id ||
    !token ||
    !hasDatabase ||
    !process.env.AUTH_SECRET ||
    !(/^[a-zA-Z0-9_-]{12,64}$/.test(id) && /^[a-zA-Z0-9_-]{43}$/.test(token))
  )
    return null;
  const record = await db.newsletterSubscriber.findUnique({ where: { id } });
  return record && validSubscription(id, record.unsubscribeHash, token, purpose)
    ? record
    : null;
}
export async function Subscription({
  value,
  subscribe,
  done,
}: {
  value: string;
  subscribe: boolean;
  done: boolean;
}) {
  const purpose = subscribe ? "subscribe" : "unsubscribe",
    record = done ? null : await lookup(value, purpose);
  if (!done && !record) notFound();
  async function update() {
    "use server";
    const item = await lookup(value, purpose);
    if (item)
      await db.newsletterSubscriber.updateMany({
        where: {
          id: item.id,
          unsubscribeHash: item.unsubscribeHash,
          active: !subscribe,
        },
        data: subscribe
          ? { active: true, consentedAt: new Date() }
          : { active: false, unsubscribeHash: randomUUID() },
      });
    redirect("/" + purpose + "/" + value + "?done=1");
  }
  const title = subscribe
    ? "Confirm Your Subscription"
    : "Unsubscribe from StarShine";
  return (
    <>
      <Banner title={title} />
      <section className="wrap section narrow">
        {done ? (
          <p>
            {subscribe
              ? "Your subscription request has been processed."
              : "Your unsubscribe request has been processed."}
          </p>
        ) : (
          <form action={update}>
            <button className="button solid">
              {subscribe ? "Confirm Subscription" : "Unsubscribe"}
            </button>
          </form>
        )}
      </section>
    </>
  );
}
