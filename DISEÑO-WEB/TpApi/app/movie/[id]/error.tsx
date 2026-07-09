"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h2 className="text-2xl font-bold text-red-400 mb-3">Algo salió mal</h2>
      <p className="text-gray-400 mb-6 max-w-md">
        No se pudieron cargar los detalles de la película. Verificá tu conexión e intentá nuevamente.
      </p>
      <button
        onClick={reset}
        className="bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-semibold py-2 px-6 rounded-lg transition-colors duration-150"
      >
        Reintentar
      </button>
    </div>
  );
}
