import { currentAdmin } from "@/lib/permissions";
import { db } from "@/lib/prisma";
import { subscriptionUrl } from "@/lib/newsletter";
const csv = (value: unknown) => {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^\s*[=+\-@]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
};
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ module: string }> },
) {
  const { module } = await params,
    user = await currentAdmin();
  if (!user || (module === "subscribers" && user.role !== "SUPER"))
    return new Response(null, { status: 403 });
  const orderBy = { createdAt: "desc" as const };
  let rows: Record<string, unknown>[];
  if (module === "inquiries")
    rows = (await db.contactInquiry.findMany({ orderBy })).map(
      ({
        name,
        email,
        phone,
        kind,
        subject,
        message,
        consent,
        status,
        createdAt,
      }) => ({
        name,
        email,
        phone,
        kind,
        subject,
        message,
        consent,
        status,
        createdAt,
      }),
    );
  else if (module === "sponsor-inquiries")
    rows = (await db.sponsorshipInquiry.findMany({ orderBy })).map(
      ({
        name,
        business,
        email,
        phone,
        interest,
        preferredEvent,
        message,
        status,
        createdAt,
      }) => ({
        name,
        business,
        email,
        phone,
        interest,
        preferredEvent,
        message,
        status,
        createdAt,
      }),
    );
  else if (module === "subscribers")
    rows = (await db.newsletterSubscriber.findMany({ orderBy })).map(
      ({ id, name, email, consentedAt, active, unsubscribeHash }) => ({
        name,
        email,
        consentedAt,
        active,
        unsubscribeUrl: active ? subscriptionUrl(id, unsubscribeHash) : "",
      }),
    );
  else return new Response(null, { status: 404 });
  const columns = Object.keys(rows[0] || { name: "", email: "" });
  const body = [
    columns.map(csv).join(","),
    ...rows.map((row) => columns.map((k) => csv(row[k])).join(",")),
  ].join("\r\n");
  await db.auditLog.create({
    data: {
      userId: user.id,
      entity: module,
      action: "EXPORT",
      recordId: "all",
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="' + module + '.csv"',
      "Cache-Control": "no-store",
    },
  });
}
