# Tareas — API de Farmacia

Estados: `[ ]` pendiente, `[-]` en curso, `[x]` completada. Cada tarea debe cerrarse con un commit independiente y sus pruebas.

## SDD y scaffolding
- [x] T-001 Documentar alcance, RF, decisiones de contrato y trazabilidad inicial en `spec.md`.
- [x] T-002 Crear scaffolding NestJS 11 con pnpm, TypeScript estricto y estructura modular.
- [x] T-003 Configurar lint, build, Jest/supertest y scripts gates.
- [-] T-004 Configurar PostgreSQL/ORM, variables, módulo de persistencia y entorno de tests; falta validar conexión/migración real.
- [-] T-005 Configurar validación global y Swagger; faltan DTOs/contratos documentados de los recursos aún no implementados.

## Modelo y datos
- [x] T-006 Crear entidad Usuario/Rol y autenticación básica de persistencia.
- [x] T-007 Crear entidades Medicamento, PrincipioActivo y relación N-N; migración.
- [x] T-008 Crear Lote, Venta, DetalleVenta, ObraSocial y relaciones; migración.
- [-] T-009 Implementar seed reproducible mínimo y provisión opcional de ADMIN; falta ejecutarlo contra DB.
- [-] T-010 Probar migración y seed desde base vacía; job PostgreSQL agregado, pendiente resultado CI.

## API y seguridad
- [-] T-011 Implementar registro/login, hash, JWT, guards y roles (RF-01); pruebas reales de permisos JWT añadidas al job PostgreSQL, pendientes de ejecución CI.
- [x] T-012 Implementar CRUD de medicamentos y principios activos asociados (RF-02).
- [x] T-013 Implementar búsqueda, filtro combinado por receta, ordenamiento y paginación (RF-02).
- [x] T-014 Implementar alta/consulta de lotes y filtros de vencimiento (RF-03).
- [x] T-015 Implementar listado de obras sociales con salida segura (RF-04).

## Ventas y cobertura
- [x] T-016 Implementar asignación FEFO y distribución entre lotes; integración en venta con orden determinista.
- [-] T-017 Implementar transacción y bloqueo pesimista; rollback/concurrencia tienen pruebas PostgreSQL reales añadidas, pendientes de ejecución CI.
- [x] T-018 Implementar receta, snapshots de importes, descuento porcentual y redondeo a centavos.
- [x] T-019 Implementar creación y consulta de venta, validaciones y códigos/errores requeridos.
- [-] T-020 Añadir tests unitarios y e2e mapeados a cada RF; suite PostgreSQL cubre seed repetido, JWT/roles, rollback y concurrencia, pendiente resultado CI.

## Entrega
- [-] T-021 Documentación técnica inicial y variables; README actualizado con contratos y estrategia de ventas, falta DER final.
- [x] T-022 Colección `.http` cubre estado, auth, medicamentos, lotes, obras sociales y ventas.
- [x] T-023 Añadir workflow GitHub Actions para lint/build/test/e2e en push y PR.
- [ ] T-024 Completar `MEMORY.md`, confirmar protección de merge y revisión de secretos.
- [ ] T-025 Ejecutar verificación limpia de todos los gates y arranque local.
- [ ] T-026 Evaluar bonus Docker/CD/observabilidad solo tras los gates.
