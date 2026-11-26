import { createHmac, timingSafeEqual } from "node:crypto";
import { siteUrl } from "./content";
export function subscriptionToken(id: string, nonce: string, purpose: string) {
  return createHmac("sha256", process.env.AUTH_SECRET!)
    .update(purpose + ":" + id + ":" + nonce)
    .digest("base64url");
}
export const subscriptionUrl = (
  id: string,
  nonce: string,
  purpose = "unsubscribe",
) =>
  siteUrl().replace(/\/$/, "") +
  "/" +
  purpose +
  "/" +
  id +
  "." +
  subscriptionToken(id, nonce, purpose);
export function validSubscription(
  id: string,
  nonce: string,
  token: string,
  purpose: string,
) {
  const expected = Buffer.from(subscriptionToken(id, nonce, purpose)),
    actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
