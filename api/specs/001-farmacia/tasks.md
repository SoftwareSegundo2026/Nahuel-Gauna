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
- [-] T-014 Implementar CRUD seguro de lotes, filtros de vencimiento y protección del historial (RF-03); falta CI PostgreSQL tras este cambio.
- [-] T-015 Implementar CRUD de obras sociales, límites de descuento y salida segura (RF-04); falta CI PostgreSQL tras este cambio.

## Ventas y cobertura
- [x] T-016 Implementar asignación FEFO y distribución entre lotes; integración en venta con orden determinista.
- [x] T-017 Implementar transacción y bloqueo pesimista; rollback y concurrencia comprobados en PostgreSQL 16 en CI.
- [-] T-018 Implementar receta opcional cuando no aplica, snapshots de importes y descuentos 0–100 con redondeo a centavos; validar migración/rango en CI.
- [x] T-019 Implementar creación y consulta de venta, validaciones y códigos/errores requeridos.
- [-] T-020 Añadir tests unitarios y e2e mapeados a cada RF; se agregaron pruebas PostgreSQL de búsqueda/paginación, filtros, límites CHECK, venta FEFO exitosa y se concretó la matriz con nombres de pruebas. Gates unit/e2e locales pasan; ejecutar la suite PostgreSQL y confirmar CI de esta rama antes de cerrar.

## Entrega
- [x] T-021 Documentación técnica, DER, variables y contratos actualizados en README.
- [-] T-022 Colección `.http` actualizada con los flujos CRUD nuevos; verificar sus requests al integrar.
- [-] T-023 Workflow ampliado para ejecutar en cada push/PR; PR #12 integrado y los cambios de esta rama aún requieren CI verde.
- [-] T-024 `MEMORY.md` actualizado y secretos revisados; comprobar/configurar manualmente protección requerida de `develop` en GitHub.
- [-] T-025 Instalación congelada, lint, build, unit/e2e y PostgreSQL CI verificados; repetir CI tras este cierre y confirmar arranque local de entrega.
- [ ] T-026 Bonus Docker/CD/observabilidad no iniciado; opcional, fuera del alcance obligatorio.
