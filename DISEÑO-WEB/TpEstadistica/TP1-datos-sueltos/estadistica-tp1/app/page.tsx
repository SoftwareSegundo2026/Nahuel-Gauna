"use client";

import { useEffect, useState } from "react";
import DatasetCard from "@/components/DatasetCard";
import { Dataset, DatasetIndice } from "@/types/dataset";

interface DatasetResumen {
  id: string;
  titulo: string;
  descripcion: string;
  cantidad: number;
}

export default function HomePage() {
  const [datasets, setDatasets] = useState<DatasetResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function cargarDatasets() {
      try {
        const res = await fetch("/data/indice.json");
        if (!res.ok) throw new Error("No se pudo cargar el índice");
        const indice: DatasetIndice = await res.json();

        const detalles = await Promise.all(
          indice.datasets.map(async (entry) => {
            const detalleRes = await fetch(entry.ruta);
            const detalle: Dataset = await detalleRes.json();
            return {
              id: detalle.id,
              titulo: detalle.titulo,
              descripcion: detalle.descripcion,
              cantidad: detalle.valores.length,
            };
          })
        );

        setDatasets(detalles);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    cargarDatasets();
  }, []);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-10 border-b border-line pb-8">
        <span className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
          Índice
        </span>
        <h1 className="font-serif text-4xl text-ink mt-2 mb-2">
          Datasets disponibles
        </h1>
        <p className="text-ink-muted text-sm max-w-2xl">
          Elegí un conjunto de datos para ver sus medidas de tendencia
          central, dispersión y tabla de frecuencias.
        </p>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-card border border-line h-36 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <p className="text-red-400 text-center py-16">
          No se pudieron cargar los datasets. Intentá de nuevo más tarde.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {datasets.map((dataset) => (
            <DatasetCard key={dataset.id} {...dataset} />
          ))}
        </div>
      )}
    </section>
  );
}
