import { createClient } from "@libsql/client";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("prepares and resets the E2E database in a clean directory", async () => {
  const root = mkdtempSync(join(tmpdir(), "cineclub-e2e-"));
  const script = fileURLToPath(
    new URL("../scripts/setup-e2e-database.mjs", import.meta.url),
  );
  try {
    const setup = () => {
      const result = spawnSync(process.execPath, [script], {
        cwd: root,
        encoding: "utf8",
      });
      expect(result.status, result.stderr).toBe(0);
    };

    setup();
    const client = createClient({
      url: `file:${join(root, "data/e2e.sqlite")}`,
    });
    try {
      const showtimes = () => client.execute("SELECT id FROM showtimes");
      expect((await showtimes()).rows.map((row) => row.id)).toEqual([
        "e2e-showtime",
      ]);
      await client.execute("DELETE FROM showtimes");
      setup();
      expect((await showtimes()).rows.map((row) => row.id)).toEqual([
        "e2e-showtime",
      ]);
    } finally {
      client.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
