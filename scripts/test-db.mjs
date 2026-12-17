import PG from "embedded-postgres";
import fs from "node:fs";
import { randomBytes } from "node:crypto";
fs.mkdirSync(".local", { recursive: true });
const key = () => randomBytes(32).toString("hex");
if (!fs.existsSync(".local/test.env"))
  fs.writeFileSync(
    ".local/test.env",
    `DATABASE_URL=postgres://postgres:${key()}@127.0.0.1:55473/postgres
ADMIN_EMAIL=owner@example.test
ADMIN_PASSWORD=${key()}
BETTER_AUTH_SECRET=${key()}
SITE_URL=http://localhost:3001
`,
    { mode: 0o600 },
  );
const env = process
  .getBuiltinModule("node:util")
  .parseEnv(fs.readFileSync(".local/test.env", "utf8"));
const db = new PG({
  user: "postgres",
  password: new URL(env.DATABASE_URL).password,
  databaseDir: process.cwd() + "/.local/pg",
  port: 55473,
  persistent: true,
  authMethod: "scram-sha-256",
});
if (!fs.existsSync(".local/pg/PG_VERSION")) await db.initialise();
await db.start();
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, async () => {
    await db.stop();
    process.exit(0);
  });
