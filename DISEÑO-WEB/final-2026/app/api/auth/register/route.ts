import { NextResponse } from "next/server";
import { authSchema } from "@/lib/validation/auth";
import { createSession, registerUser } from "@/lib/services/session";

export async function POST(request: Request) {
  const parsed = authSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Revisá el correo y la contraseña (mínimo 10 caracteres)." },
      { status: 400 },
    );
  let user;
  try {
    user = await registerUser(parsed.data.email, parsed.data.password);
  } catch (error) {
    const isDuplicate =
      error instanceof Error && error.message === "EMAIL_ALREADY_REGISTERED";
    return NextResponse.json(
      {
        error: isDuplicate
          ? "Ese correo ya tiene una cuenta. Probá iniciar sesión."
          : "No se pudo crear la cuenta. Intentá nuevamente.",
      },
      { status: isDuplicate ? 409 : 500 },
    );
  }

  try {
    await createSession(user);
    return NextResponse.json(
      { user: { email: user.email, role: user.role } },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "La cuenta se creó, pero no se pudo iniciar la sesión. Ingresá con el correo y la contraseña que registraste.",
      },
      { status: 500 },
    );
  }
}
