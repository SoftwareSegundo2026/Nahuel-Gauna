import { FilaFrecuencia } from "@/types/dataset";

export function media(valores: number[]): number {
  if (valores.length === 0) return 0;
  return valores.reduce((acc, v) => acc + v, 0) / valores.length;
}

export function mediana(valores: number[]): number {
  if (valores.length === 0) return 0;
  const ordenados = [...valores].sort((a, b) => a - b);
  const n = ordenados.length;
  const mitad = Math.floor(n / 2);
  return n % 2 === 0
    ? (ordenados[mitad - 1] + ordenados[mitad]) / 2
    : ordenados[mitad];
}

export function moda(valores: number[]): number[] {
  if (valores.length === 0) return [];
  const frecuencias = new Map<number, number>();
  for (const v of valores) {
    frecuencias.set(v, (frecuencias.get(v) ?? 0) + 1);
  }
  const maxFrecuencia = Math.max(...frecuencias.values());
  return [...frecuencias.entries()]
    .filter(([, frecuencia]) => frecuencia === maxFrecuencia)
    .map(([valor]) => valor)
    .sort((a, b) => a - b);
}

export function varianza(valores: number[]): number {
  if (valores.length === 0) return 0;
  const m = media(valores);
  return valores.reduce((acc, v) => acc + (v - m) ** 2, 0) / valores.length;
}

export function desvioMedio(valores: number[]): number {
  if (valores.length === 0) return 0;
  const m = media(valores);
  return valores.reduce((acc, v) => acc + Math.abs(v - m), 0) / valores.length;
}

export function desvioEstandar(valores: number[]): number {
  return Math.sqrt(varianza(valores));
}

export function tablaFrecuencias(valores: number[]): FilaFrecuencia[] {
  if (valores.length === 0) return [];
  const ordenados = [...valores].sort((a, b) => a - b);
  const n = ordenados.length;
  const frecuencias = new Map<number, number>();
  for (const v of ordenados) {
    frecuencias.set(v, (frecuencias.get(v) ?? 0) + 1);
  }

  let acumulada = 0;
  return [...frecuencias.entries()].map(([valor, frecuencia]) => {
    acumulada += frecuencia;
    const relativa = frecuencia / n;
    return {
      valor,
      frecuencia,
      acumulada,
      relativa,
      porcentual: relativa * 100,
    };
  });
}
