import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  holdSeatsSchema,
  cancelPurchaseSchema,
} from "@/lib/validation/reservations";

const root = mkdtempSync(join(tmpdir(), "cineclub-test-"));
process.env.TURSO_DATABASE_URL = `file:${join(root, "test.sqlite")}`;
delete process.env.TURSO_AUTH_TOKEN;
process.env.SESSION_SECRET = "unit-test-secret-that-is-long-enough-123";

let db: typeof import("@/lib/repositories/database").db;
let repository: typeof import("@/lib/repositories/reservations");
let domain: typeof import("@/lib/services/reservations");
const now = new Date("2030-06-01T12:00:00.000Z");

beforeAll(async () => {
  ({ db } = await import("@/lib/repositories/database"));
  repository = await import("@/lib/repositories/reservations");
  domain = await import("@/lib/services/reservations");
  await db.executeMultiple(
    readFileSync(new URL("../../scripts/schema.sql", import.meta.url), "utf8"),
  );
});

beforeEach(async () => {
  await db.execute("DELETE FROM reservations");
  await db.execute("DELETE FROM showtimes");
  await db.execute({
    sql: "INSERT INTO showtimes (id,movie_id,starts_at,auditorium) VALUES (?,?,?,?)",
    args: [
      "future",
      123,
      new Date(now.getTime() + 5 * 60 * 60 * 1000).toISOString(),
      "Sala 1",
    ],
  });
  await db.execute({
    sql: "INSERT INTO showtimes (id,movie_id,starts_at,auditorium) VALUES (?,?,?,?)",
    args: ["past", 123, new Date(now.getTime() - 1000).toISOString(), "Sala 1"],
  });
});

afterAll(async () => {
  await db?.close();
  rmSync(root, { recursive: true, force: true });
});

describe("validación de reservas", () => {
  it("acepta hasta seis butacas distintas", () => {
    expect(
      holdSeatsSchema.safeParse({
        showtimeId: "future",
        seatIds: ["A01", "A02", "A03", "A04", "A05", "A06"],
      }).success,
    ).toBe(true);
  });
  it("rechaza siete butacas", () => {
    expect(
      holdSeatsSchema.safeParse({
        showtimeId: "future",
        seatIds: ["A01", "A02", "A03", "A04", "A05", "A06", "A07"],
      }).success,
    ).toBe(false);
  });
  it("rechaza butacas fuera del mapa de seis filas por ocho asientos", () => {
    for (const seatId of ["Z99", "G01", "A09", "A00"]) {
      expect(
        holdSeatsSchema.safeParse({ showtimeId: "future", seatIds: [seatId] })
          .success,
      ).toBe(false);
    }
  });
  it("rechaza butacas repetidas en la solicitud", () => {
    expect(
      holdSeatsSchema.safeParse({
        showtimeId: "future",
        seatIds: ["A01", "A01"],
      }).success,
    ).toBe(false);
  });
  it("rechaza códigos de compra inválidos", () => {
    expect(cancelPurchaseSchema.safeParse({ purchaseCode: "x" }).success).toBe(
      false,
    );
  });
});

describe("serialización de filas libSQL", () => {
  it("devuelve horarios como objetos planos y serializables", async () => {
    const showtimes = await repository.listShowtimes();
    const showtime = showtimes.find((item) => item.id === "future");

    expect(showtime).toBeDefined();
    expect(Object.getPrototypeOf(showtime)).toBe(Object.prototype);
    expect(Object.getOwnPropertyNames(showtime!)).toEqual([
      "id",
      "movie_id",
      "starts_at",
      "auditorium",
    ]);
    expect(JSON.parse(JSON.stringify(showtime))).toEqual(showtime);
  });
});

describe("motor transaccional de butacas", () => {
  it("crea un bloqueo con vencimiento a diez minutos", async () => {
    const hold = await domain.holdSeats("alumno-1", "future", ["A01"], now);
    expect(hold.status).toBe("held");
    expect(hold.expires_at).toBe(
      new Date(now.getTime() + 600_000).toISOString(),
    );
  });
  it("recupera el hold activo y sus butacas para el mismo usuario", async () => {
    const hold = await domain.holdSeats(
      "alumno-1",
      "future",
      ["A01", "A02"],
      now,
    );
    expect(await domain.activeSeatHold("alumno-1", "future", now)).toEqual({
      id: hold.id,
      expires_at: hold.expires_at,
      seatIds: ["A01", "A02"],
    });
    expect(await domain.activeSeatHold("alumno-2", "future", now)).toBeNull();
  });
  it("no recupera un hold expirado", async () => {
    await domain.holdSeats("alumno-1", "future", ["A03"], now);
    expect(
      await domain.activeSeatHold(
        "alumno-1",
        "future",
        new Date(now.getTime() + 600_000),
      ),
    ).toBeNull();
  });
  it("rechaza funciones que ya comenzaron", async () => {
    await expect(
      domain.holdSeats("alumno-1", "past", ["A01"], now),
    ).rejects.toThrow("SHOWTIME_PASSED");
  });
  it("rechaza en el servicio un identificador de butaca fuera del mapa", async () => {
    for (const seatId of ["Z99", "G01", "A09", "A00"]) {
      await expect(
        domain.holdSeats("alumno-1", "future", [seatId], now),
      ).rejects.toThrow("INVALID_SEAT");
    }
  });
  it("rechaza asientos ocupados por otra reserva", async () => {
    await domain.holdSeats("alumno-1", "future", ["A01"], now);
    await expect(
      domain.holdSeats("alumno-2", "future", ["A01"], now),
    ).rejects.toThrow("SEAT_UNAVAILABLE");
  });
  it("solo permite que una solicitud concurrente reserve la misma butaca", async () => {
    const claims = await Promise.allSettled([
      domain.holdSeats("alumno-1", "future", ["B01"], now),
      domain.holdSeats("alumno-2", "future", ["B01"], now),
    ]);
    expect(claims.filter((claim) => claim.status === "fulfilled")).toHaveLength(
      1,
    );
    expect(claims.filter((claim) => claim.status === "rejected")).toHaveLength(
      1,
    );
  });
  it("libera una butaca cuando vence el bloqueo", async () => {
    await domain.holdSeats("alumno-1", "future", ["C01"], now);
    const next = await domain.holdSeats(
      "alumno-2",
      "future",
      ["C01"],
      new Date(now.getTime() + 600_001),
    );
    expect(next.status).toBe("held");
    const result = await db.execute(
      "SELECT status FROM reservations WHERE user_id='alumno-1'",
    );
    expect(result.rows[0]?.status).toBe("expired");
  });
  it("vence el bloqueo exactamente al alcanzar los diez minutos", async () => {
    await domain.holdSeats("alumno-1", "future", ["C02"], now);
    await domain.showtimeAvailability(
      "future",
      new Date(now.getTime() + 600_000),
    );
    const result = await db.execute(
      "SELECT status FROM reservations WHERE user_id='alumno-1'",
    );
    expect(result.rows[0]?.status).toBe("expired");
  });
  it("marca como vencidos los holds al consultar el historial", async () => {
    const hold = await domain.holdSeats("alumno-1", "future", ["C08"], now);
    const tickets = await repository.getUserReservations(
      "alumno-1",
      new Date(now.getTime() + 600_000),
    );
    expect(tickets.find((ticket) => ticket.id === hold.id)?.status).toBe(
      "expired",
    );
  });
  it("permite liberar un bloqueo antes del vencimiento", async () => {
    const hold = await domain.holdSeats("alumno-1", "future", ["C03"], now);
    await domain.releaseSeatHold("alumno-1", hold.id);
    expect(
      (await domain.showtimeAvailability("future", now)).occupied,
    ).not.toContain("C03");
  });
  it("permite actualizar las butacas de un bloqueo existente sin duplicarlo", async () => {
    const hold = await domain.holdSeats("alumno-1", "future", ["C04"], now);
    const update = await domain.holdSeats(
      "alumno-1",
      "future",
      ["C05"],
      now,
      hold.id,
    );
    expect(update.id).toBe(hold.id);
    expect(JSON.parse(update.seat_ids)).toEqual(["C05"]);
    expect((await domain.showtimeAvailability("future", now)).occupied).toEqual(
      ["C05"],
    );
  });
  it("no permite reutilizar un hold de una función en otra", async () => {
    await db.execute({
      sql: "INSERT INTO showtimes (id,movie_id,starts_at,auditorium) VALUES (?,?,?,?)",
      args: [
        "future-2",
        123,
        new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString(),
        "Sala 2",
      ],
    });
    const hold = await domain.holdSeats("alumno-1", "future", ["C06"], now);
    await expect(
      domain.holdSeats("alumno-1", "future-2", ["C07"], now, hold.id),
    ).rejects.toThrow("HOLD_NOT_ACTIVE");
    expect((await domain.showtimeAvailability("future", now)).occupied).toEqual(
      ["C06"],
    );
    expect(
      (await domain.showtimeAvailability("future-2", now)).occupied,
    ).toEqual([]);
  });
  it("confirma la compra con código único", async () => {
    const hold = await domain.holdSeats("alumno-1", "future", ["D01"], now);
    const confirmed = await domain.confirmReservation("alumno-1", hold.id, now);
    expect(confirmed.status).toBe("confirmed");
    expect(confirmed.purchase_code).toMatch(/^CC-[A-F0-9]{12}$/);
  });
  it("no confirma un bloqueo vencido", async () => {
    const hold = await domain.holdSeats("alumno-1", "future", ["D02"], now);
    await expect(
      domain.confirmReservation(
        "alumno-1",
        hold.id,
        new Date(now.getTime() + 600_000),
      ),
    ).rejects.toThrow("HOLD_NOT_ACTIVE");
  });
});

describe("cancelación de entradas", () => {
  async function confirmedTicket(userId: string, seatId: string) {
    const hold = await domain.holdSeats(userId, "future", [seatId], now);
    return domain.confirmReservation(userId, hold.id, now);
  }

  it("permite cancelar cuando faltan más de dos horas", async () => {
    const ticket = await confirmedTicket("alumno-1", "E01");
    expect(
      (await domain.cancelPurchase("alumno-1", ticket.purchase_code!, now))
        .status,
    ).toBe("cancelled");
  });
  it("rechaza cancelar cuando faltan exactamente dos horas", async () => {
    const ticket = await confirmedTicket("alumno-1", "E02");
    const showtime = await repository.getShowtime("future");
    const atBoundary = new Date(
      new Date(showtime!.starts_at).getTime() - 7_200_000,
    );
    await expect(
      domain.cancelPurchase("alumno-1", ticket.purchase_code!, atBoundary),
    ).rejects.toThrow("CANCELLATION_WINDOW_CLOSED");
  });
  it("rechaza cancelar cuando faltan menos de dos horas", async () => {
    const ticket = await confirmedTicket("alumno-1", "E03");
    const showtime = await repository.getShowtime("future");
    const afterBoundary = new Date(
      new Date(showtime!.starts_at).getTime() - 7_199_000,
    );
    await expect(
      domain.cancelPurchase("alumno-1", ticket.purchase_code!, afterBoundary),
    ).rejects.toThrow("CANCELLATION_WINDOW_CLOSED");
  });
  it("libera las butacas al cancelar una compra elegible", async () => {
    const ticket = await confirmedTicket("alumno-1", "E04");
    await domain.cancelPurchase("alumno-1", ticket.purchase_code!, now);
    expect(
      (await domain.showtimeAvailability("future", now)).occupied,
    ).not.toContain("E04");
  });
  it("no permite cancelar la entrada de otra persona", async () => {
    const ticket = await confirmedTicket("alumno-1", "E05");
    await expect(
      domain.cancelPurchase("alumno-2", ticket.purchase_code!, now),
    ).rejects.toThrow("PURCHASE_NOT_CANCELLABLE");
  });
});
