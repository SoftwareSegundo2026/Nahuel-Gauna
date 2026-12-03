import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/services/session";
import {
  activeSeatHold,
  holdSeats,
  ReservationError,
} from "@/lib/services/reservations";
import {
  holdSeatsSchema,
  showtimeQuerySchema,
} from "@/lib/validation/reservations";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user)
    return NextResponse.json(
      { error: "Iniciá sesión para recuperar tu reserva." },
      { status: 401 },
    );
  if (user.role !== "alumno")
    return NextResponse.json(
      { error: "Solo las cuentas alumno pueden comprar entradas." },
      { status: 403 },
    );
  const parsed = showtimeQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success || !parsed.data.showtimeId)
    return NextResponse.json(
      { error: "Indicá una función válida." },
      { status: 400 },
    );
  return NextResponse.json({
    reservation: await activeSeatHold(user.id, parsed.data.showtimeId),
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user)
    return NextResponse.json(
      { error: "Iniciá sesión para reservar butacas." },
      { status: 401 },
    );
  if (user.role !== "alumno")
    return NextResponse.json(
      { error: "Solo las cuentas alumno pueden comprar entradas." },
      { status: 403 },
    );
  const parsed = holdSeatsSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Seleccioná entre 1 y 6 butacas distintas." },
      { status: 400 },
    );
  try {
    return NextResponse.json(
      {
        reservation: await holdSeats(
          user.id,
          parsed.data.showtimeId,
          parsed.data.seatIds,
          new Date(),
          parsed.data.reservationId,
        ),
      },
      { status: parsed.data.reservationId ? 200 : 201 },
    );
  } catch (error) {
    const code =
      error instanceof ReservationError ? error.code : "RESERVATION_FAILED";
    const status =
      code === "SHOWTIME_NOT_FOUND" ? 404 : code === "INVALID_SEAT" ? 400 : 409;
    const messages: Record<string, string> = {
      MAX_SEATS_EXCEEDED: "El máximo es 6 butacas por compra.",
      SHOWTIME_PASSED: "Esta función ya comenzó y no se puede comprar.",
      INVALID_SEAT: "Una o más butacas no existen en el mapa de esta sala.",
      SEAT_UNAVAILABLE: "Una o más butacas ya están ocupadas o reservadas.",
    };
    return NextResponse.json(
      { error: messages[code] ?? "No se pudo reservar esa selección." },
      { status },
    );
  }
}
