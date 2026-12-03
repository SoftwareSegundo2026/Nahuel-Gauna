import { createClient } from "@libsql/client";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  throw new Error("Set TURSO_DATABASE_URL before running db:setup.");
}

function safeTarget(databaseUrl) {
  if (databaseUrl.startsWith("file:")) return "configured local libSQL file";
  try {
    return `configured remote libSQL host ${new URL(databaseUrl).host}`;
  } catch {
    return "configured libSQL database";
  }
}

console.info(`Applying idempotent schema to the ${safeTarget(url)}.`);
console.info("Credential values will not be displayed.");

const client = createClient({
  url,
  ...(process.env.TURSO_AUTH_TOKEN
    ? { authToken: process.env.TURSO_AUTH_TOKEN }
    : {}),
});

try {
  await client.executeMultiple(
    readFileSync(new URL("./schema.sql", import.meta.url), "utf8"),
  );

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email || password) {
    if (!email || !password || password.length < 12) {
      throw new Error(
        "To create the initial admin, provide ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.",
      );
    }

    const existing = await client.execute({
      sql: "SELECT id FROM users WHERE email=?",
      args: [email],
    });
    if (existing.rows.length === 0) {
      const salt = randomBytes(16).toString("hex");
      const passwordHash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
      await client.execute({
        sql: "INSERT INTO users (id,email,password_hash,role,created_at) VALUES (?,?,?,'admin',?) ON CONFLICT(email) DO NOTHING",
        args: [randomUUID(), email, passwordHash, new Date().toISOString()],
      });
      console.info("Initial admin account created.");
    } else {
      console.info(
        "An account for the configured admin email already exists; it was not changed.",
      );
    }
  } else {
    console.info("Schema setup complete; no admin credentials were provided.");
  }
} finally {
  await client.close();
}
