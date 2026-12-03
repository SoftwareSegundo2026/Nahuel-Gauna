import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/services/session";
import {
  getAllReservations,
  listShowtimes,
} from "@/lib/repositories/reservations";
import { expireHolds } from "@/lib/repositories/reservations";

export async function GET() {
  const user = await getSessionUser();
  if (!user)
    return NextResponse.json({ error: "Iniciá sesión." }, { status: 401 });
  if (user.role !== "admin")
    return NextResponse.json(
      { error: "Se requiere rol admin." },
      { status: 403 },
    );
  await expireHolds(new Date());
  const [showtimes, reservations] = await Promise.all([
    listShowtimes(),
    getAllReservations(),
  ]);
  return NextResponse.json({
    showtimes,
    reservations,
  });
}
