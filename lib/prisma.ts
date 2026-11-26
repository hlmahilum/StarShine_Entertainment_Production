import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalDb = globalThis as typeof globalThis & {
  starshineDb?: PrismaClient;
};
export const hasDatabase = Boolean(process.env.DATABASE_URL);
export const db = globalDb.starshineDb ?? new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    max: 4,
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 10000,
  }),
});
if (process.env.NODE_ENV !== "production") globalDb.starshineDb = db;