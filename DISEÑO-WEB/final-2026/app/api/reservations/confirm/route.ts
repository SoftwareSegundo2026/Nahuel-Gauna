import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/services/session";
import {
  confirmReservation,
  ReservationError,
} from "@/lib/services/reservations";
import { confirmHoldSchema } from "@/lib/validation/reservations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "alumno")
    return NextResponse.json(
      { error: "Iniciá sesión con una cuenta alumno." },
      { status: user ? 403 : 401 },
    );
  const parsed = confirmHoldSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "La reserva no es válida." },
      { status: 400 },
    );
  try {
    return NextResponse.json({
      reservation: await confirmReservation(user.id, parsed.data.reservationId),
    });
  } catch (error) {
    const code =
      error instanceof ReservationError ? error.code : "CONFIRMATION_FAILED";
    return NextResponse.json(
      {
        error:
          code === "HOLD_NOT_ACTIVE"
            ? "La reserva venció o ya fue confirmada."
            : "No se pudo confirmar la compra.",
      },
      { status: 409 },
    );
  }
}
