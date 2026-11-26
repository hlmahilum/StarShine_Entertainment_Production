"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { currentAdmin, requireAdmin } from "@/lib/permissions";
import { moduleFor, table } from "@/lib/admin-data";
import { settingFields } from "@/lib/admin-config";
import { fieldData } from "@/lib/admin-validation";
import { signOut } from "@/lib/auth";
function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}
const rejection = (error: unknown) =>
  error instanceof z.ZodError
    ? error.issues.map((i) => i.message).join(" · ")
    : error instanceof Error &&
        error.message.startsWith("Select an unambiguous")
      ? error.message
      : "Could not save changes. Check the values and related records.";
export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}
export async function saveRecord(
  key: string,
  id: string | null,
  _state: string,
  form: FormData,
) {
  const config = moduleFor(key),
    user = await currentAdmin();
  if (
    !config ||
    !user ||
    (config.superOnly && user.role !== "SUPER") ||
    (!id && config.noCreate)
  )
    return "Access denied.";
  if (config.noCreate && key !== "subscribers" && user.role !== "SUPER")
    return "Inquiry status can be changed by a super administrator.";
  let saved: string;
  try {
    const data = fieldData(config.fields, form);
    if (key === "events") {
      if (["upcoming", "past", "tours"].includes(String(data.slug)))
        return "Choose a different event URL slug.";
      const { startsAt, endsAt, doorsAt } = data;
      if (
        !(startsAt instanceof Date && endsAt instanceof Date) ||
        endsAt <= startsAt ||
        (doorsAt instanceof Date && doorsAt > startsAt)
      )
        return "Doors must open by showtime, and the show must end after it starts.";
      const { artistIds, tourId } = data as {
        artistIds: string[];
        tourId: string | null;
      };
      delete data.artistIds;
      delete data.tourId;
      data.artists = {
        ...(id ? { deleteMany: {} } : {}),
        create: [...new Set(artistIds)].map((artistId) => ({
          artist: { connect: { id: artistId } },
        })),
      };
      if (tourId)
        data.tourDate = id
          ? { upsert: { create: { tourId }, update: { tourId } } }
          : { create: { tourId } };
      else if (id) data.tourDate = { delete: { eventId: id } };
    }
    if (key === "news" && data.published && !data.publishedAt)
      data.publishedAt = new Date();
    if (key === "users") {
      const password = data.password as string;
      delete data.password;
      if (!id && !password)
        return "A password is required for a new administrator.";
      if (password) data.passwordHash = await hash(password, 12);
    }
    saved = await db.$transaction(async (tx) => {
      if (key === "users") {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(249214)`;
        if (id) {
          const before = await tx.user.findUniqueOrThrow({ where: { id } });
          if (
            before.active &&
            before.role === "SUPER" &&
            (!data.active || data.role !== "SUPER") &&
            (await tx.user.count({ where: { active: true, role: "SUPER" } })) <
              2
          )
            throw Error("Keep at least one active super administrator.");
          if (
            data.passwordHash ||
            before.active !== data.active ||
            before.role !== data.role ||
            before.email !== data.email
          )
            data.sessionVersion = { increment: 1 };
        }
      }
      if (
        key === "events" &&
        id &&
        data.tourDate &&
        "delete" in (data.tourDate as object)
      ) {
        await tx.tourDate.deleteMany({ where: { eventId: id } });
        delete data.tourDate;
      }
      if (key === "subscribers" && id) {
        const subscriber = await tx.newsletterSubscriber.findUniqueOrThrow({
          where: { id },
        });
        if (subscriber.active && !data.active)
          data.unsubscribeHash = randomUUID();
        if (!subscriber.active && data.active) data.consentedAt = new Date();
      }
      const delegate = table(config, tx);
      const row = id
        ? await delegate.update({ where: { id }, data, select: { id: true } })
        : await delegate.create({ data, select: { id: true } });
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: id ? "UPDATE" : "CREATE",
          entity: key,
          recordId: row.id,
        },
      });
      return row.id;
    });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Keep at least"))
      return error.message;
    return rejection(error);
  }
  refresh();
  if (!id)
    redirect(
      "/admin/" + key + "?edit=" + encodeURIComponent(saved) + "&saved=1",
    );
  return "Saved.";
}
export async function removeRecord(
  key: string,
  id: string,
  _state: string,
  form: FormData,
) {
  const config = moduleFor(key),
    user = await currentAdmin();
  if (
    !config ||
    config.noDelete ||
    !user ||
    (config.superOnly && user.role !== "SUPER")
  )
    return "Access denied.";
  if (form.get("confirm") !== "on")
    return "Confirm this action before continuing.";
  try {
    await db.$transaction(async (tx) => {
      if (key === "events")
        await tx.event.update({
          where: { id },
          data: { status: "ARCHIVED", published: false },
        });
      else
        await table(config, tx).delete({ where: { id }, select: { id: true } });
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: key === "events" ? "ARCHIVE" : "DELETE",
          entity: key,
          recordId: id,
        },
      });
    });
  } catch {
    return "This record could not be removed. Check whether other records depend on it.";
  }
  refresh();
  redirect("/admin/" + key);
}
export async function reorder(key: string, ids: string[], albumId?: string) {
  const config = moduleFor(key),
    user = await currentAdmin();
  if (
    !config?.order ||
    !user ||
    (config.superOnly && user.role !== "SUPER") ||
    !Array.isArray(ids) ||
    ids.length < 2 ||
    ids.length > 500 ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => typeof id !== "string" || id.length > 80) ||
    (key === "photos" && !albumId)
  )
    return "Reordering is unavailable.";
  try {
    await db.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"order:" + key + ":" + (albumId || "all")}))`;
        const delegate = table(config, tx),
          rows = await delegate.findMany({
            where: key === "photos" ? { albumId } : {},
            select: { id: true },
          });
        if (
          rows.length !== ids.length ||
          rows.some((row) => !ids.includes(row.id))
        )
          throw Error();
        for (const [position, id] of ids.entries())
          await delegate.update({ where: { id }, data: { position } });
        await tx.auditLog.create({
          data: {
            userId: user.id,
            action: "REORDER",
            entity: key,
            recordId: albumId || "all",
          },
        });
      },
      { timeout: 20000 },
    );
  } catch {
    return "Order could not be saved. Refresh and try again.";
  }
  refresh();
  return "";
}
export async function saveSettings(_state: string, form: FormData) {
  const user = await requireAdmin(true);
  try {
    const data = fieldData(settingFields, form);
    await db.$transaction([
      ...Object.entries(data).map(([key, value]) =>
        db.siteSetting.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        }),
      ),
      db.auditLog.create({
        data: {
          userId: user.id,
          action: "UPDATE",
          entity: "settings",
          recordId: "site",
        },
      }),
    ]);
  } catch (error) {
    return rejection(error);
  }
  refresh();
  return "Website settings saved.";
}
