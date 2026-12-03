import "server-only";
import {
  cancelReservation,
  confirmHold,
  createHold,
  expireHolds,
  getActiveHold,
  getOccupiedSeats,
  getShowtime,
  listShowtimes,
  releaseHold,
} from "@/lib/repositories/reservations";

export class ReservationError extends Error {
  constructor(public readonly code: string) {
    super(code);
  }
}

export async function holdSeats(
  userId: string,
  showtimeId: string,
  seatIds: string[],
  now = new Date(),
  reservationId?: string,
) {
  if (seatIds.length > 6) throw new ReservationError("MAX_SEATS_EXCEEDED");
  try {
    return await createHold(userId, showtimeId, seatIds, now, reservationId);
  } catch (error) {
    throw new ReservationError(
      error instanceof Error ? error.message : "RESERVATION_FAILED",
    );
  }
}

export async function releaseSeatHold(userId: string, reservationId: string) {
  try {
    await releaseHold(userId, reservationId);
  } catch (error) {
    throw new ReservationError(
      error instanceof Error ? error.message : "HOLD_NOT_ACTIVE",
    );
  }
}

export async function confirmReservation(
  userId: string,
  reservationId: string,
  now = new Date(),
) {
  try {
    return await confirmHold(userId, reservationId, now);
  } catch (error) {
    throw new ReservationError(
      error instanceof Error ? error.message : "CONFIRMATION_FAILED",
    );
  }
}

export async function cancelPurchase(
  userId: string,
  purchaseCode: string,
  now = new Date(),
) {
  try {
    return await cancelReservation(userId, purchaseCode, now);
  } catch (error) {
    throw new ReservationError(
      error instanceof Error ? error.message : "CANCELLATION_FAILED",
    );
  }
}

export async function showtimeAvailability(
  showtimeId: string,
  now = new Date(),
) {
  await expireHolds(now);
  const showtime = await getShowtime(showtimeId);
  if (!showtime) throw new ReservationError("SHOWTIME_NOT_FOUND");
  return { showtime, occupied: await getOccupiedSeats(showtimeId) };
}

export async function activeSeatHold(
  userId: string,
  showtimeId: string,
  now = new Date(),
) {
  await expireHolds(now);
  const reservation = await getActiveHold(userId, showtimeId);
  if (!reservation || !reservation.expires_at) return null;
  return {
    id: reservation.id,
    expires_at: reservation.expires_at,
    seatIds: JSON.parse(reservation.seat_ids) as string[],
  };
}

export async function availableShowtimes(movieId?: number) {
  await expireHolds(new Date());
  return listShowtimes(movieId);
}
