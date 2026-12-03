import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/services/session";
import { cancelPurchase, ReservationError } from "@/lib/services/reservations";
import { cancelPurchaseSchema } from "@/lib/validation/reservations";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "alumno")
    return NextResponse.json(
      { error: "Iniciá sesión con una cuenta alumno." },
      { status: user ? 403 : 401 },
    );
  const parsed = cancelPurchaseSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "El código de compra no es válido." },
      { status: 400 },
    );
  try {
    return NextResponse.json({
      reservation: await cancelPurchase(user.id, parsed.data.purchaseCode),
    });
  } catch (error) {
    const code =
      error instanceof ReservationError ? error.code : "CANCELLATION_FAILED";
    const message =
      code === "CANCELLATION_WINDOW_CLOSED"
        ? "La cancelación solo está disponible hasta 2 horas antes de la función."
        : "No se pudo cancelar esta compra.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
