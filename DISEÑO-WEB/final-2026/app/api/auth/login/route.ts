import { NextResponse } from "next/server";
import { authSchema } from "@/lib/validation/auth";
import { createSession, loginUser } from "@/lib/services/session";

export async function POST(request: Request) {
  const parsed = authSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        error:
          "Ingresá un correo válido y una contraseña de al menos 10 caracteres.",
      },
      { status: 400 },
    );
  let user;
  try {
    user = await loginUser(parsed.data.email, parsed.data.password);
  } catch {
    return NextResponse.json(
      { error: "El correo o la contraseña no son correctos." },
      { status: 401 },
    );
  }

  try {
    await createSession(user);
    return NextResponse.json({ user: { email: user.email, role: user.role } });
  } catch {
    return NextResponse.json(
      {
        error:
          "Credenciales correctas, pero no se pudo iniciar la sesión. Intentá nuevamente.",
      },
      { status: 500 },
    );
  }
}
