import { FilaFrecuencia } from "@/types/dataset";

interface BarChartProps {
  filas: FilaFrecuencia[];
}

export default function BarChart({ filas }: BarChartProps) {
  const max = Math.max(...filas.map((fila) => fila.frecuencia), 1);

  return (
    <div className="flex items-end gap-3 h-56 overflow-x-auto pb-2">
      {filas.map((fila) => (
        <div
          key={fila.valor}
          className="flex flex-col items-center gap-2 flex-1 min-w-10 h-full"
        >
          <div className="w-full flex-1 flex items-end">
            <div
              className="w-full bg-accent transition-opacity hover:opacity-80"
              style={{ height: `${(fila.frecuencia / max) * 100}%` }}
              title={`${fila.frecuencia} veces`}
            />
          </div>
          <span className="text-xs font-serif text-ink-muted">
            {fila.valor}
          </span>
        </div>
      ))}
    </div>
  );
}
