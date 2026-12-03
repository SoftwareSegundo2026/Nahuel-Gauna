import "server-only";
import { randomUUID, randomBytes } from "node:crypto";
import {
  db,
  rowAs,
  rowsAs,
  withWriteTransaction,
} from "@/lib/repositories/database";
import type { Transaction } from "@libsql/client";
import { generateShowtimeStarts } from "@/lib/utils/cinema-time";

export type ReservationStatus = "held" | "confirmed" | "expired" | "cancelled";
export type Reservation = {
  id: string;
  user_id: string;
  showtime_id: string;
  seat_ids: string;
  status: ReservationStatus;
  expires_at: string | null;
  purchase_code: string | null;
  created_at: string;
};

export type Showtime = {
  id: string;
  movie_id: number;
  starts_at: string;
  auditorium: string;
  seat_rows: number;
  seats_per_row: number;
};

type ShowtimeSummary = Pick<
  Showtime,
  "id" | "movie_id" | "starts_at" | "auditorium"
>;

export async function expireHolds(now: Date): Promise<number> {
  const result = await db.execute({
    sql: `UPDATE reservations SET status='expired'
      WHERE status='held' AND expires_at <= ?`,
    args: [now.toISOString()],
  });
  return result.rowsAffected;
}

export async function listShowtimes(
  movieId?: number,
): Promise<ShowtimeSummary[]> {
  if (movieId !== undefined) await ensureMovieShowtimes(movieId);
  const result =
    movieId === undefined
      ? await db.execute(
          "SELECT id, movie_id, starts_at, auditorium FROM showtimes ORDER BY starts_at",
        )
      : await db.execute({
          sql: "SELECT id, movie_id, starts_at, auditorium FROM showtimes WHERE movie_id=? ORDER BY starts_at",
          args: [movieId],
        });
  return rowsAs<ShowtimeSummary>(result.rows);
}

export async function ensureMovieShowtimes(
  movieId: number,
  now = new Date(),
): Promise<void> {
  await withWriteTransaction(async (transaction) => {
    const result = await transaction.execute({
      sql: "SELECT COUNT(*) AS count FROM showtimes WHERE movie_id=? AND starts_at > ?",
      args: [movieId, now.toISOString()],
    });
    const existing = rowAs<{ count: number | bigint }>(result.rows[0]);
    if (Number(existing.count) > 0) return;

    for (const [index, start] of generateShowtimeStarts(now).entries()) {
      await transaction.execute({
        sql: "INSERT OR IGNORE INTO showtimes (id,movie_id,starts_at,auditorium) VALUES (?,?,?,?)",
        args: [
          `movie-${movieId}-${start.toISOString()}`,
          movieId,
          start.toISOString(),
          index === 0 ? "Sala 1 · 35mm" : "Sala 1",
        ],
      });
    }
  });
}

export async function getShowtime(id: string): Promise<Showtime | undefined> {
  const result = await db.execute({
    sql: "SELECT id, movie_id, starts_at, auditorium, seat_rows, seats_per_row FROM showtimes WHERE id=?",
    args: [id],
  });
  return result.rows[0] ? rowAs<Showtime>(result.rows[0]) : undefined;
}

async function occupiedSeats(
  showtimeId: string,
  transaction?: Transaction,
): Promise<string[]> {
  const query = {
    sql: `SELECT seat_ids FROM reservations
      WHERE showtime_id=? AND status IN ('held','confirmed')`,
    args: [showtimeId],
  };
  const result = transaction
    ? await transaction.execute(query)
    : await db.execute(query);
  return rowsAs<{ seat_ids: string }>(result.rows).flatMap(
    ({ seat_ids }) => JSON.parse(seat_ids) as string[],
  );
}

export async function getOccupiedSeats(showtimeId: string): Promise<string[]> {
  return occupiedSeats(showtimeId);
}

export async function getUserReservations(
  userId: string,
  now = new Date(),
): Promise<Reservation[]> {
  await expireHolds(now);
  const result = await db.execute({
    sql: "SELECT * FROM reservations WHERE user_id=? ORDER BY created_at DESC",
    args: [userId],
  });
  return rowsAs<Reservation>(result.rows);
}

export async function getActiveHold(
  userId: string,
  showtimeId: string,
): Promise<Reservation | undefined> {
  const result = await db.execute({
    sql: "SELECT * FROM reservations WHERE user_id=? AND showtime_id=? AND status='held' ORDER BY created_at DESC LIMIT 1",
    args: [userId, showtimeId],
  });
  return result.rows[0] ? rowAs<Reservation>(result.rows[0]) : undefined;
}

export async function getAllReservations(): Promise<Reservation[]> {
  const result = await db.execute(
    "SELECT * FROM reservations ORDER BY created_at DESC",
  );
  return rowsAs<Reservation>(result.rows);
}

export async function createHold(
  userId: string,
  showtimeId: string,
  seatIds: string[],
  now: Date,
  reservationId?: string,
): Promise<Reservation> {
  return withWriteTransaction(async (transaction) => {
    await transaction.execute({
      sql: "UPDATE reservations SET status='expired' WHERE status='held' AND expires_at <= ?",
      args: [now.toISOString()],
    });

    const showtimeResult = await transaction.execute({
      sql: "SELECT id, movie_id, starts_at, auditorium, seat_rows, seats_per_row FROM showtimes WHERE id=?",
      args: [showtimeId],
    });
    const showtime = showtimeResult.rows[0]
      ? rowAs<Showtime>(showtimeResult.rows[0])
      : undefined;
    if (!showtime) throw new Error("SHOWTIME_NOT_FOUND");
    if (new Date(showtime.starts_at).getTime() <= now.getTime())
      throw new Error("SHOWTIME_PASSED");

    const invalidSeat = seatIds.some((seatId) => {
      const match = /^([A-Z])(\d{2})$/.exec(seatId);
      if (!match) return true;
      const rowIndex = match[1].charCodeAt(0) - "A".charCodeAt(0);
      const seatNumber = Number(match[2]);
      return (
        rowIndex < 0 ||
        rowIndex >= showtime.seat_rows ||
        seatNumber < 1 ||
        seatNumber > showtime.seats_per_row
      );
    });
    if (invalidSeat) throw new Error("INVALID_SEAT");

    const existingResult = reservationId
      ? await transaction.execute({
          sql: "SELECT * FROM reservations WHERE id=? AND user_id=?",
          args: [reservationId, userId],
        })
      : undefined;
    const existing = existingResult?.rows[0]
      ? rowAs<Reservation>(existingResult.rows[0])
      : undefined;
    if (
      reservationId &&
      (!existing ||
        existing.status !== "held" ||
        existing.showtime_id !== showtimeId)
    ) {
      throw new Error("HOLD_NOT_ACTIVE");
    }

    const occupied = new Set(await occupiedSeats(showtimeId, transaction));
    if (existing) {
      for (const seatId of JSON.parse(existing.seat_ids) as string[])
        occupied.delete(seatId);
    }
    if (seatIds.some((seatId) => occupied.has(seatId)))
      throw new Error("SEAT_UNAVAILABLE");

    if (existing) {
      const serializedSeats = JSON.stringify(seatIds);
      const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
      await transaction.execute({
        sql: "UPDATE reservations SET seat_ids=?,expires_at=? WHERE id=?",
        args: [serializedSeats, expiresAt, existing.id],
      });
      return { ...existing, seat_ids: serializedSeats, expires_at: expiresAt };
    }

    const reservation: Reservation = {
      id: randomUUID(),
      user_id: userId,
      showtime_id: showtimeId,
      seat_ids: JSON.stringify(seatIds),
      status: "held",
      expires_at: new Date(now.getTime() + 10 * 60 * 1000).toISOString(),
      purchase_code: null,
      created_at: now.toISOString(),
    };
    await transaction.execute({
      sql: `INSERT INTO reservations (id,user_id,showtime_id,seat_ids,status,expires_at,purchase_code,created_at)
        VALUES (?,?,?,?,?,?,?,?)`,
      args: [
        reservation.id,
        reservation.user_id,
        reservation.showtime_id,
        reservation.seat_ids,
        reservation.status,
        reservation.expires_at,
        reservation.purchase_code,
        reservation.created_at,
      ],
    });
    return reservation;
  });
}

export async function releaseHold(
  userId: string,
  reservationId: string,
): Promise<void> {
  await withWriteTransaction(async (transaction) => {
    const result = await transaction.execute({
      sql: "UPDATE reservations SET status='cancelled',expires_at=NULL WHERE id=? AND user_id=? AND status='held'",
      args: [reservationId, userId],
    });
    if (result.rowsAffected === 0) throw new Error("HOLD_NOT_ACTIVE");
  });
}

export async function confirmHold(
  userId: string,
  reservationId: string,
  now: Date,
): Promise<Reservation> {
  return withWriteTransaction(async (transaction) => {
    await transaction.execute({
      sql: "UPDATE reservations SET status='expired' WHERE status='held' AND expires_at <= ?",
      args: [now.toISOString()],
    });
    const result = await transaction.execute({
      sql: "SELECT * FROM reservations WHERE id=? AND user_id=?",
      args: [reservationId, userId],
    });
    const row = result.rows[0] ? rowAs<Reservation>(result.rows[0]) : undefined;
    if (!row || row.status !== "held") throw new Error("HOLD_NOT_ACTIVE");

    const showtimeResult = await transaction.execute({
      sql: "SELECT starts_at FROM showtimes WHERE id=?",
      args: [row.showtime_id],
    });
    const showtime = showtimeResult.rows[0]
      ? rowAs<{ starts_at: string }>(showtimeResult.rows[0])
      : undefined;
    if (!showtime || new Date(showtime.starts_at).getTime() <= now.getTime())
      throw new Error("SHOWTIME_PASSED");

    const purchaseCode = `CC-${randomBytes(6).toString("hex").toUpperCase()}`;
    await transaction.execute({
      sql: "UPDATE reservations SET status='confirmed',expires_at=NULL,purchase_code=? WHERE id=?",
      args: [purchaseCode, reservationId],
    });
    return {
      ...row,
      status: "confirmed",
      expires_at: null,
      purchase_code: purchaseCode,
    };
  });
}

export async function cancelReservation(
  userId: string,
  purchaseCode: string,
  now: Date,
): Promise<Reservation> {
  return withWriteTransaction(async (transaction) => {
    const result = await transaction.execute({
      sql: `SELECT r.*, s.starts_at FROM reservations r
        JOIN showtimes s ON s.id=r.showtime_id WHERE r.purchase_code=? AND r.user_id=?`,
      args: [purchaseCode, userId],
    });
    const row = result.rows[0]
      ? rowAs<Reservation & { starts_at: string }>(result.rows[0])
      : undefined;
    if (!row || row.status !== "confirmed")
      throw new Error("PURCHASE_NOT_CANCELLABLE");
    if (new Date(row.starts_at).getTime() - now.getTime() <= 2 * 60 * 60 * 1000)
      throw new Error("CANCELLATION_WINDOW_CLOSED");

    await transaction.execute({
      sql: "UPDATE reservations SET status='cancelled' WHERE id=?",
      args: [row.id],
    });
    return { ...row, status: "cancelled" };
  });
}

export async function upsertUser(
  id: string,
  email: string,
  passwordHash: string,
  role: "alumno" | "admin",
  now: Date,
): Promise<void> {
  await db.execute({
    sql: "INSERT INTO users (id,email,password_hash,role,created_at) VALUES (?,?,?,?,?)",
    args: [id, email, passwordHash, role, now.toISOString()],
  });
}

export function isEmailUniqueConstraintError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = "code" in error ? String(error.code) : "";
  return (
    (code.includes("CONSTRAINT") ||
      error.message.includes("UNIQUE constraint")) &&
    error.message.includes("users.email")
  );
}

export async function findUserByEmail(email: string): Promise<
  | {
      id: string;
      email: string;
      password_hash: string;
      role: "alumno" | "admin";
    }
  | undefined
> {
  const result = await db.execute({
    sql: "SELECT id,email,password_hash,role FROM users WHERE email=?",
    args: [email],
  });
  return result.rows[0]
    ? rowAs<{
        id: string;
        email: string;
        password_hash: string;
        role: "alumno" | "admin";
      }>(result.rows[0])
    : undefined;
}

export async function findUserById(
  id: string,
): Promise<
  { id: string; email: string; role: "alumno" | "admin" } | undefined
> {
  const result = await db.execute({
    sql: "SELECT id,email,role FROM users WHERE id=?",
    args: [id],
  });
  return result.rows[0]
    ? rowAs<{ id: string; email: string; role: "alumno" | "admin" }>(
        result.rows[0],
      )
    : undefined;
}
