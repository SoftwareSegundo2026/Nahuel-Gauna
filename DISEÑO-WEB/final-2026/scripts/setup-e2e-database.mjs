import { createClient } from "@libsql/client";
import { mkdirSync, readFileSync } from "node:fs";

const e2eUrl = "file:./data/e2e.sqlite";
process.env.TURSO_DATABASE_URL = e2eUrl;
delete process.env.TURSO_AUTH_TOKEN;

mkdirSync("./data", { recursive: true });
const client = createClient({ url: e2eUrl });
try {
  await client.executeMultiple(
    readFileSync(new URL("./schema.sql", import.meta.url), "utf8"),
  );
  await client.execute("DELETE FROM reservations");
  await client.execute("DELETE FROM showtimes");
  await client.execute("DELETE FROM users");
  await client.execute({
    sql: "INSERT INTO showtimes (id,movie_id,starts_at,auditorium) VALUES (?,?,?,?)",
    args: [
      "e2e-showtime",
      999_999,
      "2099-06-01T22:30:00.000Z",
      "Sala de prueba",
    ],
  });
  console.info(
    "Prepared isolated local Playwright database at data/e2e.sqlite.",
  );
} finally {
  await client.close();
}
