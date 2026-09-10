import { FilaFrecuencia } from "@/types/dataset";

interface FrequencyTableProps {
  filas: FilaFrecuencia[];
  unidad: string;
}

export default function FrequencyTable({ filas, unidad }: FrequencyTableProps) {
  return (
    <table className="w-full text-sm text-left border-collapse">
      <thead>
        <tr className="border-b-2 border-ink text-ink-muted uppercase text-xs tracking-wide">
          <th className="py-2 pr-4">Valor (xi)</th>
          <th className="py-2 pr-4">Frecuencia (fi)</th>
          <th className="py-2 pr-4">Frec. acumulada (Fi)</th>
          <th className="py-2 pr-4">Frec. relativa (fr)</th>
          <th className="py-2">Frec. porcentual (fr%)</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={fila.valor} className="border-b border-line text-ink">
            <td className="py-2 pr-4 font-serif">
              {fila.valor} {unidad}
            </td>
            <td className="py-2 pr-4">{fila.frecuencia}</td>
            <td className="py-2 pr-4">{fila.acumulada}</td>
            <td className="py-2 pr-4">{fila.relativa.toFixed(3)}</td>
            <td className="py-2">{fila.porcentual.toFixed(1)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
