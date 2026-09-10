export interface Dataset {
  id: string;
  titulo: string;
  descripcion: string;
  unidad: string;
  valores: number[];
}

export interface DatasetIndiceEntry {
  id: string;
  ruta: string;
  unidad: string;
}

export interface DatasetIndice {
  id: string;
  titulo: string;
  descripcion: string;
  datasets: DatasetIndiceEntry[];
}

export interface FilaFrecuencia {
  valor: number;
  frecuencia: number;
  acumulada: number;
  relativa: number;
  porcentual: number;
}
