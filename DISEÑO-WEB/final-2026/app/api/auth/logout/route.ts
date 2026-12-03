import { NextResponse } from "next/server";
import { clearSession } from "@/lib/services/session";

export async function POST() {
  await clearSession();
  return NextResponse.json({ ok: true });
}
