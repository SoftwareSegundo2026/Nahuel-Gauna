"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton({ email }: { email: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      className="logout-button"
      onClick={() => void logout()}
      disabled={pending}
      type="button"
    >
      {pending ? "Saliendo…" : `${email} · Salir`}
    </button>
  );
}
