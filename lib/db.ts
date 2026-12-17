import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import {
  pgTable,
  jsonb,
  integer,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { Site, inquiry } from "./content";
import type { z } from "zod";
const globalDb = globalThis as typeof globalThis & { portfolioPool?: Pool };
// Development hot reloads can keep an old pool after .env changes.
if (
  globalDb.portfolioPool &&
  globalDb.portfolioPool.options.connectionString !== process.env.DATABASE_URL
) {
  void globalDb.portfolioPool.end();
  globalDb.portfolioPool = undefined;
}
export const pool = (globalDb.portfolioPool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 4,
  connectionTimeoutMillis: 20000,
  idleTimeoutMillis: 10000,
}));
export const db = drizzle(pool);
export const pages = pgTable("portfolio", {
  id: integer().primaryKey(),
  revision: integer().notNull().default(1),
  draft: jsonb().$type<Site>().notNull(),
  live: jsonb().$type<Site>().notNull(),
});
export const messages = pgTable("inquiries", {
  id: uuid().primaryKey().defaultRandom(),
  body: jsonb().$type<z.infer<typeof inquiry>>().notNull(),
  created: timestamp({ withTimezone: true }).defaultNow().notNull(),
  status: text().default("New").notNull(),
});
