# Evaluacion TP API - Nahuel Gauna

Fecha: 2026-07-13
Escala: 0 a 10

## Verificacion de criterios solicitados

- Archivo de ambiente: Cumple
- Informacion principal en cards: Cumple
- Estructura semantica (navbar/main/footer): Cumple
- Componentes reutilizables: Cumple
- Paginacion: Cumple
- Uso de mas de un endpoint: Cumple
- Pagina con datos del alumno + explicacion de API: Cumple
- Comentarios en JSON y visualizacion: Cumple

## Resultado tecnico

- Diagnostico de errores del proyecto: sin errores detectados.
- Scripts de ejecucion detectados en package.json: dev, build, start.
- Prueba de ejecucion real: pnpm install OK, pnpm approve-builds --all OK, pnpm build FAIL.
- Detalle de fallo en build: variable de entorno faltante (TMDB_BASE_URL) al recolectar datos de pagina.
- Estado de ejecucion real: parcial (instala, requiere configurar env para compilar).

## Nota final

Nota: 8.0/10

Motivo: cumple la consigna principal con buena estructura, pero pierde puntaje por no compilar en build sin configuracion adicional de entorno.
