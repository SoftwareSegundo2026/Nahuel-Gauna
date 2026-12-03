import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/services/session";
import { getUserReservations } from "@/lib/repositories/reservations";

export async function GET() {
  const user = await getSessionUser();
  if (!user)
    return NextResponse.json(
      { error: "Iniciá sesión para ver tus entradas." },
      { status: 401 },
    );
  if (user.role !== "alumno")
    return NextResponse.json(
      { error: "Solo las cuentas alumno tienen entradas personales." },
      { status: 403 },
    );
  return NextResponse.json({ tickets: await getUserReservations(user.id) });
}
