"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";

export function TicketQr({ value }: { value: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas)
      void QRCode.toCanvas(canvas, value, {
        width: 128,
        margin: 1,
        color: { dark: "#15151a", light: "#fff8f4" },
      });
  }, [value]);
  return (
    <canvas
      className="ticket-qr"
      ref={canvasRef}
      role="img"
      aria-label={`Código QR para la entrada ${value}`}
    />
  );
}
