import type { Prisma } from "@/generated/prisma/client";
import { db } from "./prisma";
import { modules, type Module } from "./admin-config";
export type RecordRow = { id: string } & Record<string, unknown>;
type Where = Record<string, unknown>;
type Delegate = {
  findMany(args: {
    select?: Where;
    where?: Where;
    orderBy?: Where | Where[];
    take?: number;
    skip?: number;
  }): Promise<RecordRow[]>;
  findUnique(args: {
    where: { id: string };
    select?: Where;
  }): Promise<RecordRow | null>;
  count(args?: { where?: Where }): Promise<number>;
  create(args: { data: Where; select: { id: true } }): Promise<{ id: string }>;
  update(args: {
    where: { id: string };
    data: Where;
    select?: { id: true };
  }): Promise<{ id: string }>;
  delete(args: {
    where: { id: string };
    select: { id: true };
  }): Promise<{ id: string }>;
};
export function moduleFor(key: string): Module | undefined {
  return Object.hasOwn(modules, key) ? modules[key] : undefined;
}
export function table(
  config: Module,
  client: Prisma.TransactionClient = db,
): Delegate {
  return client[
    config.model as keyof Prisma.TransactionClient
  ] as unknown as Delegate;
}
export function rowOrder(config: Module) {
  return config.fields.some((f) => f.key === "position")
    ? [{ position: "asc" }, { createdAt: "desc" }]
    : [{ createdAt: "desc" }];
}
export async function adminRow(config: Module, id: string) {
  const select = Object.fromEntries(
    config.fields
      .filter((f) => !["password", "artistIds", "tourId"].includes(f.key))
      .map((f) => [f.key, true]),
  );
  if (config.noCreate && config.model !== "newsletterSubscriber")
    Object.assign(
      select,
      { name: true, email: true, phone: true, message: true, createdAt: true },
      config.model === "contactInquiry"
        ? { kind: true, subject: true, consent: true }
        : { business: true, interest: true, preferredEvent: true },
    );
  if (config.model === "event")
    Object.assign(select, {
      artists: { select: { artistId: true } },
      tourDate: { select: { tourId: true } },
    });
  return table(config).findUnique({
    where: { id },
    select: { ...select, id: true },
  });
}
export function adminLabel(row: RecordRow) {
  return (
    String(row.name || row.title || row.caption || row.label || row.id) +
    (row.city ? " · " + row.city : "")
  );
}
