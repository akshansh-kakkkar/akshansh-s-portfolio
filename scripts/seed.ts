import { db, pages, pool } from "../lib/db";
import { createAuth } from "../lib/auth";
import { initial } from "../lib/content";
import { z } from "zod";
const auth = createAuth(true);
const email = z.email().parse(process.env.ADMIN_EMAIL).toLowerCase();
const { rows } = await pool.query('SELECT email FROM "user"');
if (rows.length && (rows.length !== 1 || rows[0].email !== email))
  throw Error("Check existing owner");
if (!rows.length)
  await auth.api.signUpEmail({
    body: {
      name: "Akshansh Kakkar",
      email,
      password: z.string().min(14).max(128).parse(process.env.ADMIN_PASSWORD),
    },
  });
const draft = initial();
await db
  .insert(pages)
  .values({ id: 1, draft, live: draft })
  .onConflictDoNothing();
await pool.end();
console.log("Owner and initial content ready");
