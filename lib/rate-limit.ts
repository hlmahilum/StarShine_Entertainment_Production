import { createHmac } from "node:crypto";
import { db } from "./prisma";
export const requestIdentity = (headers: Headers) =>
  headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
  headers.get("x-real-ip") ||
  "local";
export async function rateLimit(
  scope: string,
  identity: string,
  limit: number,
  windowMinutes: number,
) {
  const now = new Date(),
    expiresAt = new Date(+now + windowMinutes * 60_000);
  const key = createHmac("sha256", process.env.AUTH_SECRET || "starshine-local")
    .update(scope + "|" + identity)
    .digest("hex");
  const [result] = await db.$queryRaw<{ count: number }[]>`
   INSERT INTO "RateLimit" ("id","key","count","expiresAt","createdAt","updatedAt") VALUES (${key},${key},1,${expiresAt},${now},${now})
   ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "RateLimit"."expiresAt" <= ${now} THEN 1 ELSE LEAST("RateLimit"."count"+1,${limit + 1}) END,
   "expiresAt"=CASE WHEN "RateLimit"."expiresAt" <= ${now} THEN ${expiresAt} ELSE "RateLimit"."expiresAt" END,"updatedAt"=${now}
   RETURNING "count"
 `;
  if (Math.random() < 0.02)
    await db.rateLimit.deleteMany({ where: { expiresAt: { lt: now } } });
  return result.count <= limit;
}
