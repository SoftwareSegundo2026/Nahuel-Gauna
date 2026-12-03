import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/services/session";
import { releaseSeatHold } from "@/lib/services/reservations";
import { releaseHoldSchema } from "@/lib/validation/reservations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "alumno")
    return NextResponse.json(
      { error: "Iniciá sesión con una cuenta alumno." },
      { status: user ? 403 : 401 },
    );
  const parsed = releaseHoldSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "La reserva no es válida." },
      { status: 400 },
    );
  try {
    await releaseSeatHold(user.id, parsed.data.reservationId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "La reserva ya venció o no se puede liberar." },
      { status: 409 },
    );
  }
}
