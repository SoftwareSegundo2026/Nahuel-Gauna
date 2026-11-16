# MEMORY.md — TP NestJS

Memoria del proyecto entre sesiones. Máximo ~50 líneas. Se actualiza al terminar **cada tarea**.

## Estado actual
- Fase del flujo: TP-1 spec, plan y tareas 001 aprobadas; implementación completada en la rama `feature/tp1-chinook` con commits separados T1–T14; pendiente de publicar tras gates finales.
- Specs activas: `specs/001-chinook-nest/`; `specs/000-ejemplo-chinook/` es solo referencia.
- Tests (16/11/2026): `corepack pnpm --dir PROGRAMACION/nestjs-music lint`, `build`, `test` (19 tests) y `test:e2e` (4 tests) → verdes en la rama TP1 reconstruida.
- TypeScript estricto: `corepack pnpm --dir PROGRAMACION/nestjs-music exec tsc --noEmit --pretty false` → verde.

## Decisiones (y por qué)
- Arrancamos desde `Material-Clase/nestjs-music` porque ya trae Vitest + ConfigModule.
- Persistencia SQLite sobre una copia de trabajo de Chinook; la semilla se mantiene intacta.
- Lecturas públicas; las escrituras TP-1 usan `CHINOOK_WRITE_KEY` temporal, reemplazable en TP-2.
- `MediaType` solo enriquece respuestas de pistas; no tiene CRUD en TP-1. El filtro por género se posterga a TP-3.

## Aprendizajes y errores a evitar
- Al instalar pnpm desde un workspace anidado, usar explícitamente `pnpm --dir PROGRAMACION/nestjs-music`; sin `--dir`, Corepack/pnpm puede operar sobre la raíz incorrecta.
- `ValidationPipe`, Swagger y los recursos temporales de e2e se configuran mediante `src/common/configure-app.ts` y `test/setup-e2e.ts`.

## Próximos pasos
- La rama TP1 parte de `origin/main`; sus commits T1–T14 se crearon ahora, no son una recuperación del historial anterior.
- No incluir archivos ajenos sin seguimiento de `PROGRAMACION/` al publicar.
