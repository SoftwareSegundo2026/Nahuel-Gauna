# Tareas — API de Farmacia

Estados: `[ ]` pendiente, `[-]` en curso, `[x]` completada. Cada tarea debe cerrarse con un commit independiente y sus pruebas.

## SDD y scaffolding
- [x] T-001 Documentar alcance, RF, decisiones de contrato y trazabilidad inicial en `spec.md`.
- [x] T-002 Crear scaffolding NestJS 11 con pnpm, TypeScript estricto y estructura modular.
- [x] T-003 Configurar lint, build, Jest/supertest y scripts gates.
- [x] T-004 Configurar PostgreSQL/ORM, variables y persistencia; migración validada en PostgreSQL 16 de CI.
- [x] T-005 Configurar validación global y Swagger; contratos de rutas y DTOs generados y cubiertos por prueba OpenAPI.

## Modelo y datos
- [x] T-006 Crear entidad Usuario/Rol y autenticación básica de persistencia.
- [x] T-007 Crear entidades Medicamento, PrincipioActivo y relación N-N; migración.
- [x] T-008 Crear Lote, Venta, DetalleVenta, ObraSocial y relaciones; migración.
- [x] T-009 Implementar seed reproducible mínimo y provisión opcional de ADMIN; el seed repetido se verifica en CI.
- [x] T-010 Probar migración y seed desde base vacía con PostgreSQL 16 en CI.

## API y seguridad
- [x] T-011 Implementar registro/login, hash, JWT, guards y roles (RF-01); JWT real y roles probados contra PostgreSQL en CI.
- [x] T-012 Implementar CRUD de medicamentos y principios activos asociados (RF-02).
- [x] T-013 Implementar búsqueda, filtro combinado por receta, ordenamiento y paginación (RF-02).
- [x] T-014 Implementar CRUD seguro de lotes, filtros de vencimiento y protección del historial (RF-03); PR #13 integrado y sus 4 checks de GitHub pasaron.
- [x] T-015 Implementar CRUD de obras sociales, límites de descuento y salida segura (RF-04); PR #13 integrado y sus 4 checks de GitHub pasaron.

## Ventas y cobertura
- [x] T-016 Implementar asignación FEFO y distribución entre lotes; integración en venta con orden determinista.
- [x] T-017 Implementar transacción y bloqueo pesimista; rollback y concurrencia comprobados en PostgreSQL 16 en CI.
- [x] T-018 Implementar receta opcional cuando no aplica, snapshots de importes y descuentos 0–100 con redondeo a centavos; implementación y migración incluidos en PR #13, cuyos 4 checks de GitHub pasaron.
- [x] T-019 Implementar creación y consulta de venta, validaciones y códigos/errores requeridos.
- [x] T-020 Añadir tests unitarios y e2e mapeados a cada RF; la matriz nombra las pruebas y se agregaron casos PostgreSQL de búsqueda/paginación, filtros, límites CHECK y venta FEFO exitosa. Lint/build, 29 unitarias y 10 e2e pasaron localmente; los jobs `quality` y `postgres-integration` pasaron en CI para PR #14.

## Entrega
- [x] T-021 Documentación técnica, DER, variables y contratos actualizados en README.
- [x] T-022 Colección `.http` actualizada y flujos probados manualmente en `farmacia_test` con fixtures únicos: auth/roles, CRUD medicamentos/lotes/obras sociales, filtros, venta FEFO/descuento/stock, receta, stock insuficiente e integridad del historial. Resultados detallados en README y MEMORY.
- [x] T-023 Workflow configurado para push y pull request; PR #12 integrado y sus checks reportados exitosos.
- [x] T-024 `MEMORY.md` actualizado; revisión local de archivos rastreados: solo `.env.example` contiene valores de ejemplo y `.env` está ignorado. La búsqueda de patrones comunes no encontró credenciales en otros archivos; no equivale a un escaneo exhaustivo del historial. Ruleset activo `Protect develop — PR and CI required`, dirigido a `develop`, exige PR y checks `quality` + `postgres-integration`, bloquea force-push y borrado; 0 aprobaciones requeridas.
- [x] T-025 En `17d750d`, instalación congelada, lint, build, 29 unitarias y 10 e2e pasaron localmente; CI del merge #15 tuvo `quality` y `postgres-integration` verdes. En `farmacia_test` pasaron migraciones, seed repetido y 14 pruebas PostgreSQL. API local: rutas de API/Swagger 200 y flujos manuales auth/roles, CRUD, filtros, FEFO, receta, stock y protección de historial aprobados. La base `farmacia` no fue modificada. Cierre posterior: PR #17 quedó integrado como `ee4e8c6`; run #38 aprobó `quality` y `postgres-integration`. Ruleset activo de `develop` verificado en Settings.
- [ ] T-026 Bonus Docker/CD/observabilidad no iniciado; opcional, fuera del alcance obligatorio.
