# Plan de implementación — API de Farmacia

## Contexto

Implementación nueva en `/api` de la raíz del repositorio; no reutilizar como producto los proyectos de otros dominios. La consigna se conserva en `Programacion-Final/`. Requisitos fuente: `Programacion-Final/README.md`, `DOMINIO.md`, `RUBRICA.md` y `ENTREGA.md`; contrato detallado en `spec.md`.

## Principios

- Seguir SDD: spec aprobada → plan → tareas → implementación y pruebas → actualizar memoria.
- Un commit por tarea implementada; no mezclar features no especificadas.
- DTOs explícitos, TypeScript estricto y capas controller → service/facade → repository/DAO.
- Usar PostgreSQL y un ORM permitido para soportar migraciones y transacciones/bloqueos reales.
- Priorizar puntos y gates obligatorios; bonus al final.

## Fases

### Fase 1 — Especificación y base técnica
1. Aprobar alcance, decisiones del contrato y trazabilidad RF/tests.
2. Crear proyecto NestJS 11/12 con pnpm, lint, build y suites unit/e2e ejecutables.
3. Configurar entorno, PostgreSQL, ORM, validación global, errores HTTP y Swagger.

### Fase 2 — Persistencia y dominio
4. Crear entidades y relaciones; migraciones desde cero y seed idempotente.
5. Implementar repositorios/DAO y pruebas de persistencia.

### Fase 3 — Seguridad y API de administración
6. Implementar autenticación, hash, JWT, roles y provisionamiento seguro de ADMIN.
7. Implementar medicamentos, principios activos, lotes y obras sociales; búsqueda/filtros/paginación.

### Fase 4 — Venta
8. Implementar servicio de venta transaccional con FEFO, stock, receta, descuento y snapshots.
9. Verificar rollback, conflictos, y concurrencia en PostgreSQL.

### Fase 5 — Entrega
10. Completar pruebas RF unit/e2e, README, Swagger, `.env.example`, colección HTTP y `MEMORY.md`.
11. Configurar Actions para los cuatro gates y verificar instalación limpia, migraciones, seed y arranque.
12. Solo si gates están verdes, valorar bonus.

## Dependencias y riesgos

- RF-01 depende del modelo de usuario y secretos JWT; provisionamiento ADMIN debe evitar credenciales fijas.
- RF-02/03/04 dependen del esquema/migraciones.
- RF-05 depende de todas las entidades y de la estrategia transaccional/concurrencia del motor.
- Para concurrencia se necesita una transacción con bloqueo de filas o mecanismo equivalente específico del ORM/DB; no usar SQLite como sustituto silencioso.
- Pruebas por RF son más exigentes que el mínimo global; la matriz de `spec.md` se mantiene sincronizada.
- El contrato de registro público, receta, FEFO con reparto, descuento porcentual y redondeo está documentado como decisión de implementación, no como texto literal de la consigna.

## Definition of Done por tarea

- Requisito y criterios de aceptación están identificados en `spec.md`.
- Código respeta capas/DTOs/seguridad y no introduce deuda prohibida.
- Tests unitarios/e2e relevantes añadidos y pasan.
- README/Swagger/colección actualizados cuando cambia el contrato.
- `pnpm lint`, `pnpm build`, `pnpm test`, `pnpm test:e2e` siguen verdes al cierre de la rama.
- Se actualiza `tasks.md` y `MEMORY.md`; commit aislado por tarea.
