import { NextResponse } from "next/server";
import {
  availableShowtimes,
  showtimeAvailability,
} from "@/lib/services/reservations";
import { showtimeQuerySchema } from "@/lib/validation/reservations";

export async function GET(request: Request) {
  const parsed = showtimeQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "La película indicada no es válida." },
      { status: 400 },
    );
  if (parsed.data.showtimeId) {
    try {
      return NextResponse.json(
        await showtimeAvailability(parsed.data.showtimeId),
      );
    } catch {
      return NextResponse.json(
        { error: "No encontramos esa función." },
        { status: 404 },
      );
    }
  }
  return NextResponse.json({
    showtimes: await availableShowtimes(parsed.data.movieId),
  });
}
