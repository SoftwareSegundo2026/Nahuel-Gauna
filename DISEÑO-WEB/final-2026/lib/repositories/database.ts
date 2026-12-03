import "server-only";
import { createClient, type Client, type Transaction } from "@libsql/client";

type GlobalWithDb = typeof globalThis & {
  cineclubDb?: Client;
  cineclubDbUrl?: string;
};
const globalForDb = globalThis as GlobalWithDb;

function getClient(): Client {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    throw new Error(
      "TURSO_DATABASE_URL must be configured for server database access",
    );
  }
  if (globalForDb.cineclubDb && globalForDb.cineclubDbUrl === url)
    return globalForDb.cineclubDb;

  const client = createClient({
    url,
    ...(process.env.TURSO_AUTH_TOKEN
      ? { authToken: process.env.TURSO_AUTH_TOKEN }
      : {}),
  });
  globalForDb.cineclubDb = client;
  globalForDb.cineclubDbUrl = url;
  return client;
}

export const db = new Proxy({} as Client, {
  get(_target, property) {
    const client = getClient();
    const value = Reflect.get(client, property, client) as unknown;
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export async function withWriteTransaction<T>(
  operation: (transaction: Transaction) => Promise<T>,
): Promise<T> {
  const transaction = await db.transaction("write");
  try {
    const result = await operation(transaction);
    await transaction.commit();
    return result;
  } catch (error) {
    try {
      await transaction.rollback();
    } catch {
      // Preserve the original operation/commit error if rollback also fails.
    }
    throw error;
  }
}

function toPlainValue(value: unknown): unknown {
  if (typeof value === "bigint") {
    const numberValue = Number(value);
    return Number.isSafeInteger(numberValue) ? numberValue : value.toString();
  }
  if (Array.isArray(value)) return value.map(toPlainValue);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, toPlainValue(entry)]),
    );
  }
  return value;
}

export function rowAs<T>(row: unknown): T {
  return toPlainValue(row) as T;
}

export function rowsAs<T>(rows: unknown[]): T[] {
  return rows.map(rowAs<T>);
}
