"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CancelTicketButton({ purchaseCode }: { purchaseCode: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function cancel() {
    setPending(true);
    setMessage("");
    const response = await fetch("/api/reservations/cancel", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ purchaseCode }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setMessage(body.error ?? "No se pudo cancelar la entrada.");
      setPending(false);
      return;
    }
    router.refresh();
  }
  return (
    <div>
      <button
        className="cancel-button"
        type="button"
        onClick={() => void cancel()}
        disabled={pending}
      >
        {pending ? "Cancelando…" : "Cancelar compra"}
      </button>
      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
