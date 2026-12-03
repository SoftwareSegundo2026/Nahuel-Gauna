import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      {
        find: "server-only",
        replacement: resolve(root, "lib/server-only-test.ts"),
      },
      { find: "@", replacement: root },
    ],
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
    restoreMocks: true,
  },
});
