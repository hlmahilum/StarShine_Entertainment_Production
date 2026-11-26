import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db, hasDatabase } from "@/lib/prisma";
import { publicSchemas, type FormMode } from "@/lib/validations";
import { rateLimit, requestIdentity } from "@/lib/rate-limit";
import { mail } from "@/lib/mailer";
import { settingsDefault, siteUrl } from "@/lib/content";
import { subscriptionUrl } from "@/lib/newsletter";
const response = (message: string, status = 200) =>
  NextResponse.json({ message }, { status });
export async function POST(
  request: Request,
  { params }: { params: Promise<{ mode: string }> },
) {
  const { mode } = await params;
  if (!Object.hasOwn(publicSchemas, mode))
    return response("Form not found.", 404);
  const origin = request.headers.get("origin");
  if (
    origin &&
    ![new URL(request.url).origin, new URL(siteUrl()).origin].includes(origin)
  )
    return response("Request origin is invalid.", 403);
  if (!hasDatabase)
    return response(
      "Online submissions are temporarily unavailable. Please use the email address on the Contact page.",
      503,
    );
  if (Number(request.headers.get("content-length")) > 20_000)
    return response("Your submission is too large.", 413);
  const raw = await request.text();
  if (raw.length > 20_000)
    return response("Your submission is too large.", 413);
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
    if (!input || typeof input !== "object") throw Error();
  } catch {
    return response("Invalid submission.", 400);
  }
  if (input.website) return response("Thank you for your submission.");
  const parsed = publicSchemas[mode as FormMode].safeParse(input);
  if (!parsed.success)
    return response(
      parsed.error.issues
        .map((issue) => String(issue.path[0]) + ": " + issue.message)
        .join(" · "),
      422,
    );
  try {
    if (
      !(await rateLimit(
        "public:" + mode,
        requestIdentity(request.headers),
        12,
        15,
      )) ||
      !(await rateLimit("email:" + mode, parsed.data.email, 4, 60))
    )
      return response("Too many submissions. Please try again later.", 429);
    const { website: _website, ...data } = parsed.data;
    if (mode === "newsletter" && "consent" in data && !("message" in data)) {
      if (
        !process.env.AUTH_SECRET ||
        !process.env.RESEND_API_KEY ||
        !process.env.EMAIL_FROM
      )
        return response(
          "Newsletter registration is temporarily unavailable.",
          503,
        );
      const subscriber = await db.newsletterSubscriber.upsert({
        where: { email: data.email },
        update: {},
        create: {
          name: data.name,
          email: data.email,
          unsubscribeHash: randomUUID(),
          active: false,
        },
      });
      if (!subscriber.active)
        await mail(
          data.email,
          "Confirm your StarShine subscription",
          "Confirm your subscription to StarShine updates: " +
            subscriptionUrl(
              subscriber.id,
              subscriber.unsubscribeHash,
              "subscribe",
            ),
        );
      return response(
        "If this address needs confirmation, look for an email with your subscription link.",
      );
    }
    const inbox =
      process.env.NOTIFICATION_EMAIL ||
      (await db.siteSetting.findUnique({ where: { key: "email" } }))?.value ||
      settingsDefault.email;
    if (
      "kind" in data &&
      "subject" in data &&
      typeof data.subject === "string" &&
      typeof data.kind === "string" &&
      "phone" in data &&
      "message" in data
    ) {
      await db.contactInquiry.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          kind: data.kind,
          subject: data.subject,
          message: data.message,
          consent: true,
        },
      });
      await Promise.all([
        mail(
          inbox,
          "StarShine website inquiry: " + data.kind,
          [data.name, data.email, data.phone, data.subject, data.message].join(
            "\n",
          ),
          data.email,
        ),
        mail(
          data.email,
          "StarShine received your inquiry",
          "Thank you for contacting StarShine Entertainment Production. We received your message and will get back to you.",
        ),
      ]);
      return response("Thanks. We received your inquiry.");
    }
    if ("business" in data) {
      await db.sponsorshipInquiry.create({ data });
      await mail(
        inbox,
        "New StarShine sponsorship inquiry",
        [
          data.name,
          data.business,
          data.email,
          data.phone,
          data.interest,
          data.preferredEvent,
          data.message,
        ].join("\n"),
        data.email,
      );
      return response("Thanks. We received your sponsorship inquiry.");
    }
    return response("Invalid submission.", 400);
  } catch {
    console.error("Public submission could not be saved");
    return response(
      "We could not save your submission. Please try again.",
      503,
    );
  }
}
