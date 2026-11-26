import { notFound } from "next/navigation";
import Link from "next/link";
import { DateTime } from "luxon";
import { requireAdmin } from "@/lib/permissions";
import {
  adminLabel,
  adminRow,
  moduleFor,
  rowOrder,
  table,
} from "@/lib/admin-data";
import { inquiryLabels, sponsorChoices } from "@/lib/admin-config";
import { AdminShell } from "@/components/admin/shell";
import {
  BulkPhotos,
  Editor,
  OrderList,
  Remove,
  type EditorField,
} from "@/components/admin/editor";
import { removeRecord, saveRecord } from "../actions";
const rowValue = (value: unknown, timeZone = "Australia/Sydney") =>
  value instanceof Date
    ? value.toLocaleString("en-AU", { timeZone })
    : typeof value === "boolean"
      ? value
        ? "Yes"
        : "No"
      : String(value ?? "");
type Query = {
  edit?: string;
  create?: string;
  album?: string;
  page?: string;
  saved?: string;
};
export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<Query>;
}) {
  const { module: key } = await params,
    config = moduleFor(key);
  if (!config) notFound();
  const user = await requireAdmin(config.superOnly),
    query = await searchParams,
    delegate = table(config);
  const album =
    key === "photos" && typeof query.album === "string"
      ? query.album
      : undefined;
  const record =
    typeof query.edit === "string" ? await adminRow(config, query.edit) : null;
  if (query.edit && !record) notFound();
  const editing = Boolean(record || (query.create && !config.noCreate)),
    inquiry = key === "inquiries" || key === "sponsor-inquiries";
  const base = "/admin/" + key,
    back = base + (album ? "?album=" + encodeURIComponent(album) : "");
  const where = album ? { albumId: album } : {};
  const select = Object.fromEntries(config.columns.map((x) => [x, true]));
  const pagesize = 40,
    count = await delegate.count({ where });
  const reorderable = Boolean(
    config.order && count <= 500 && (key !== "photos" || album),
  );
  const pageCount = Math.max(1, Math.ceil(count / pagesize)),
    page = reorderable
      ? 1
      : Math.max(1, Math.min(pageCount, parseInt(query.page || "1", 10) || 1));
  const rows = editing
    ? []
    : await delegate.findMany({
        select: { ...select, id: true, ...(key === "events" ? { timezone: true } : {}) },
        where,
        orderBy: rowOrder(config),
        take: reorderable ? 500 : pagesize,
        skip: (page - 1) * pagesize,
      });
  const fields: EditorField[] = editing
    ? await Promise.all(
        config.fields.map(async (f) => {
          let value =
            record?.[f.key] ??
            (f.key === "albumId"
              ? album
              : f.key === "active" && !record
                ? true
                : f.key === "timezone"
                  ? "Australia/Melbourne"
                  : undefined);
          if (f.key === "artistIds" && record)
            value = (record.artists as { artistId: string }[]).map(
              (x) => x.artistId,
            );
          if (f.key === "tourId" && record)
            value = (record.tourDate as { tourId: string } | null)?.tourId;
          if (f.type === "datetime-local" && value instanceof Date)
            value = DateTime.fromJSDate(value, {
              zone: String(record?.timezone || "Australia/Sydney"),
            }).toFormat("yyyy-MM-dd'T'HH:mm");
          const source = f.relation ? moduleFor(f.relation) : null;
          const labels = source?.fields.some((f) => f.key === "title")
            ? { title: true }
            : { name: true };
          const records = source
            ? (
                await table(source).findMany({
                  select: {
                    id: true,
                    ...labels,
                    ...(source.model === "event" ? { city: true } : {}),
                  },
                  orderBy: rowOrder(source),
                })
              ).map((r) => ({ id: r.id, label: adminLabel(r) }))
            : undefined;
          return {
            ...f,
            value:
              typeof value === "boolean" || Array.isArray(value)
                ? value
                : value === undefined
                  ? undefined
                  : String(value),
            records,
          };
        }),
      )
    : [];
  const albums =
    key === "photos" && !editing
      ? await table(moduleFor("gallery")!).findMany({
          select: { id: true, title: true },
          orderBy: { title: "asc" },
        })
      : [];
  const editUrl = (id: string) =>
    base +
    "?edit=" +
    encodeURIComponent(id) +
    (album ? "&album=" + encodeURIComponent(album) : "");
  const newUrl =
    base + "?create=1" + (album ? "&album=" + encodeURIComponent(album) : "");
  const pageUrl = (p: number) =>
    base + "?page=" + p + (album ? "&album=" + encodeURIComponent(album) : "");
  const label = (r: Record<string, unknown>) =>
    String(
      r.title ||
        r.name ||
        r.subject ||
        r.email ||
        r.business ||
        r.caption ||
        r.label ||
        "Uncaptioned media",
    ) + (r.city ? " · " + r.city : "");
  const summary = (r: Record<string, unknown>) =>
    config.columns
      .filter((k) => r[k] !== undefined && r[k] !== null)
      .map((k) => rowValue(r[k], typeof r.timezone === "string" ? r.timezone : undefined))
      .join(" · ");
  return (
    <AdminShell role={user.role} name={user.name}>
      <div className="stack">
        <div className="admin-top">
          <h1>{config.label}</h1>
          <div className="actions">
            {editing ? (
              <Link className="button outline" href={back}>
                Back to List
              </Link>
            ) : (
              !config.noCreate && (
                <Link className="button solid" href={newUrl}>
                  Add Record
                </Link>
              )
            )}
            {!editing &&
              (inquiry || key === "subscribers") &&
              (user.role === "SUPER" || inquiry) && (
                <a className="button outline" href={"/api/admin/export/" + key}>
                  Export CSV
                </a>
              )}
          </div>
        </div>
        {query.saved && editing && <p role="status">Record saved.</p>}
        {editing ? (
          <>
            {record && inquiry && (
              <dl className="panel padding stack">
                {Object.entries(inquiryLabels)
                  .filter(([key]) => record[key] !== undefined)
                  .map(([key, label]) => (
                    <div key={key}>
                      <dt>
                        <strong>{label}</strong>
                      </dt>
                      <dd className="prose-text">{rowValue(record[key])}</dd>
                    </div>
                  ))}
              </dl>
            )}
            {record && key === "gallery" && (
              <Link
                href={"/admin/photos?album=" + record.id}
                className="button outline"
              >
                Manage Album Photos
              </Link>
            )}
            {(!inquiry || user.role === "SUPER") && (
              <Editor
                key={record?.id || "new"}
                fields={fields}
                action={saveRecord.bind(null, key, record?.id ?? null)}
              />
            )}
            {record && !config.noDelete && (
              <Remove
                action={removeRecord.bind(null, key, record.id)}
                label={key === "events" ? "Archive Event" : "Delete Record"}
              />
            )}
          </>
        ) : (
          <>
            {key === "photos" && (
              <form className="form" action={base}>
                <label>
                  Album
                  <select name="album" defaultValue={album || ""}>
                    <option value="">All albums</option>
                    {albums.map((a) => (
                      <option key={a.id} value={a.id}>
                        {String(a.title)}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="button outline">Select Album</button>
              </form>
            )}
            {album && albums.some((a) => a.id === album) && (
              <BulkPhotos album={album} />
            )}
            {key === "sponsors" && (
              <p>
                Suggested categories include {sponsorChoices.join(", ")}. Enter
                a new category to create another public grouping.
              </p>
            )}
            {reorderable && rows.length > 1 ? (
              <OrderList
                key={rows.map((r) => r.id + ":" + summary(r)).sort().join("|")}
                records={rows.map((r) => ({
                  id: r.id,
                  label: label(r),
                  summary: summary(r),
                }))}
                module={key}
                album={album}
              />
            ) : (
              <div className="admin-list">
                {rows.length ? (
                  rows.map((r) => (
                    <Link key={r.id} href={editUrl(r.id)} className="admin-row">
                      <strong>{label(r)}</strong>
                      <span>{summary(r)}</span>
                    </Link>
                  ))
                ) : (
                  <p>No records found.</p>
                )}
              </div>
            )}
            {!reorderable && pageCount > 1 && (
              <nav className="pagination">
                {page > 1 && (
                  <Link className="button outline" href={pageUrl(page - 1)}>
                    Previous
                  </Link>
                )}
                <span>
                  Page {page} of {pageCount}
                </span>
                {page < pageCount && (
                  <Link className="button outline" href={pageUrl(page + 1)}>
                    Next
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}
