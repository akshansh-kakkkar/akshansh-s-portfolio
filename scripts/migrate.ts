import { getMigrations } from "better-auth/db/migration";
import { createAuth } from "../lib/auth";
import { pool } from "../lib/db";
import { readFileSync } from "node:fs";
const migration = await getMigrations(createAuth().options);
await migration.runMigrations();
await pool.query(readFileSync("scripts/001.sql", "utf8"));
await pool.end();
console.log("Schema ready");
