"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import StatsCard from "@/components/StatsCard";
import FrequencyTable from "@/components/FrequencyTable";
import BarChart from "@/components/BarChart";
import { Dataset } from "@/types/dataset";
import {
  media,
  mediana,
  moda,
  varianza,
  desvioMedio,
  desvioEstandar,
  tablaFrecuencias,
} from "@/lib/stats";

export default function DatasetPage() {
  const params = useParams<{ id: string }>();
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelado = false;

    async function cargarDataset() {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetch(`/data/${params.id}.json`);
        if (!res.ok) throw new Error("No encontrado");
        const data: Dataset = await res.json();
        if (!cancelado) setDataset(data);
      } catch {
        if (!cancelado) setNotFound(true);
      } finally {
        if (!cancelado) setLoading(false);
      }
    }

    cargarDataset();
    return () => {
      cancelado = true;
    };
  }, [params.id]);

  if (loading) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-card border border-line w-1/3" />
          <div className="h-4 bg-card border border-line w-2/3" />
        </div>
      </section>
    );
  }

  if (notFound || !dataset) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <p className="text-6xl mb-4">📉</p>
        <h1 className="font-serif text-3xl text-ink mb-2">
          Dataset no encontrado
        </h1>
        <p className="text-ink-muted mb-8">
          No existe ningún conjunto de datos con ese identificador.
        </p>
        <Link
          href="/"
          className="text-accent hover:underline text-sm font-semibold rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          Volver
        </Link>
      </section>
    );
  }

  const valoresOrdenados = [...dataset.valores].sort((a, b) => a - b);
  const filas = tablaFrecuencias(dataset.valores);
  const unidad = dataset.unidad;

  const medidasCentrales = [
    {
      label: "Media aritmética",
      value: media(dataset.valores).toFixed(2),
      descripcion: "Promedio de todos los valores: x̄ = Σxi / n",
    },
    {
      label: "Mediana",
      value: mediana(dataset.valores).toFixed(2),
      descripcion: "Valor central de los datos ordenados",
    },
    {
      label: "Moda",
      value: moda(dataset.valores).join(", "),
      descripcion: "Valor(es) que más se repite(n)",
    },
  ];

  const medidasDispersion = [
    {
      label: "Varianza",
      value: varianza(dataset.valores).toFixed(2),
      descripcion:
        "Promedio de las distancias al cuadrado respecto a la media",
    },
    {
      label: "Desvío medio",
      value: desvioMedio(dataset.valores).toFixed(2),
      descripcion:
        "Promedio de las distancias absolutas respecto a la media",
    },
    {
      label: "Desvío estándar",
      value: desvioEstandar(dataset.valores).toFixed(2),
      descripcion: "Raíz cuadrada de la varianza",
    },
  ];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <header className="border-b border-line pb-8">
        <Link
          href="/"
          className="text-sm text-accent hover:underline font-semibold rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          Volver
        </Link>
        <h1 className="font-serif text-4xl text-ink mt-3 mb-1">
          {dataset.titulo}
        </h1>
        <p className="text-ink-muted text-sm">{dataset.descripcion}</p>
      </header>

      <section>
        <h2 className="font-serif text-xl text-ink mb-4">
          Datos ({valoresOrdenados.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {valoresOrdenados.map((valor, i) => (
            <span
              key={i}
              className="bg-card border border-line text-ink text-sm px-3 py-1 transition-colors hover:border-accent"
            >
              {valor}
            </span>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink mb-4">
          Medidas de tendencia central
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {medidasCentrales.map((m) => (
            <StatsCard
              key={m.label}
              label={m.label}
              value={m.value}
              unidad={unidad}
              descripcion={m.descripcion}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink mb-4">
          Medidas de dispersión
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {medidasDispersion.map((m) => (
            <StatsCard
              key={m.label}
              label={m.label}
              value={m.value}
              unidad={unidad}
              descripcion={m.descripcion}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink mb-4">
          Tabla de frecuencias
        </h2>
        <div className="overflow-x-auto bg-card border border-line p-4">
          <FrequencyTable filas={filas} unidad={unidad} />
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl text-ink mb-4">
          Gráfico de frecuencias
        </h2>
        <div className="bg-card border border-line p-6">
          <BarChart filas={filas} />
        </div>
      </section>
    </section>
  );
}
