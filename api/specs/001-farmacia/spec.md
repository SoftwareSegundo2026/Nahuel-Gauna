# Especificación — API de Farmacia

**Estado:** alcance funcional integrado; CI del merge final `a64f233` (PR #18, run #41) verificado; ruleset de `develop` activo. La entrega en Classroom es externa y solo se considera hecha tras confirmación del alumno.
**Dominio asignado:** Farmacia (`Programacion-Final/DOMINIO.md`)  
**Ubicación de la aplicación:** `/api` en la raíz del repositorio.

## Objetivo

Construir una API REST para administrar medicamentos, lotes, obras sociales y ventas de farmacia. La API debe persistir datos, proteger operaciones mediante JWT/roles y garantizar que una venta y sus descuentos de stock se confirmen completamente o no produzcan cambios.

## Decisiones de contrato (completan vacíos de la consigna)

1. El registro público crea exclusivamente usuarios `CLIENTE`. No acepta el rol en el payload. Los usuarios `ADMIN` se provisionan mediante configuración/seed controlado, nunca mediante registro público.
2. Las rutas de escritura del negocio (`medicamentos`, `lotes`, `ventas` y administración) requieren JWT `ADMIN`, de acuerdo con la nota del dominio. Registro y login son excepciones públicas necesarias para autenticación.
3. `POST /api/ventas` recibe cada medicamento y cantidad; no recibe `loteId`. El servidor selecciona lotes vigentes con stock por fecha de vencimiento ascendente (FEFO) y crea un detalle por lote consumido. Puede repartir la cantidad solicitada entre varios lotes. Si el stock total vigente es insuficiente, rechaza toda la operación.
4. `recetaPresentada` es opcional para medicamentos sin receta; si se omite o es `false` para un medicamento con `requiereReceta=true`, se responde `400 Bad Request`. Si se incluye, debe ser booleano. No se guarda ni transmite el documento clínico.
5. El precio de venta se toma de `Medicamento.precio`; `Lote.costo` es costo interno y no se expone en respuestas públicas. `ObraSocial.descuento` se interpreta como porcentaje entre 0 y 100 aplicado al subtotal. Se persisten subtotal, porcentaje aplicado y total para conservar el historial; importes monetarios se redondean a dos decimales.
6. Medicamentos, lotes y obras sociales tienen CRUD para cubrir el requisito general de entidades principales. Un lote referenciado por una venta no se puede modificar ni eliminar; una obra social asociada a ventas no se puede eliminar. Editar descuento afecta solo ventas futuras. Las ventas tienen alta y consulta histórica, sin edición ni borrado.
7. Los identificadores son enteros positivos. Una baja de medicamento referenciado por ventas/lotes se rechaza con `409` para preservar integridad e historial.
8. Una misma petición no puede repetir el mismo medicamento como líneas separadas; el DTO rechaza duplicados para evitar ambigüedad y sobreventa accidental.

## Actores e historias de usuario

- **US-01 Cliente:** como visitante, quiero registrarme e iniciar sesión para obtener acceso autenticado como cliente.
- **US-02 Administrador:** como administrador autenticado, quiero crear, consultar, buscar, editar y dar de baja medicamentos para mantener el catálogo.
- **US-03 Administrador:** como administrador, quiero asociar principios activos al crear/editar un medicamento y consultar sus lotes.
- **US-04 Administrador:** como administrador, quiero registrar lotes y consultar su disponibilidad, vencimiento y estado.
- **US-05 Administrador:** como administrador, quiero consultar obras sociales y sus descuentos aplicables sin revelar datos sensibles.
- **US-06 Administrador:** como administrador, quiero registrar una venta con varios medicamentos para descontar existencias FEFO y guardar un historial consistente.
- **US-07 Administrador:** como administrador, quiero consultar el detalle de una venta incluyendo sus líneas, lotes consumidos y valores históricos.

## Requisitos funcionales

### RF-01 — Autenticación y autorización

- Exponer `POST /api/auth/register` y `POST /api/auth/login`.
- Guardar contraseñas con bcrypt o argon2; nunca retornarlas.
- Emitir JWT con identidad y rol; tener roles `ADMIN` y `CLIENTE`.
- Proteger escrituras del negocio con guard de autenticación y rol ADMIN; responder `401` sin/ante token inválido y `403` con rol insuficiente.
- No aceptar `role` en registro. Respuestas sin secretos ni datos sensibles.

**Aceptación:** registro crea CLIENTE; contraseña persistida hasheada; login válido entrega token; login inválido da `401`; cliente autenticado no ejecuta escritura administrativa (`403`).

### RF-02 — Catálogo de medicamentos

- Implementar `GET /api/medicamentos?buscar=&page=&limit=`, `POST /api/medicamentos`, `GET /api/medicamentos/:id`, `PUT /api/medicamentos/:id`, `DELETE /api/medicamentos/:id`.
- Alta/edición acepta principios activos asociados; detalle incluye lotes sin datos sensibles.
- Listado soporta búsqueda textual, filtros combinables disponibles, ordenamiento permitido y paginación con `total`, `page`, `limit`.
- La baja preserva integridad: si hay dependencias históricas, responder `409`.

**Aceptación:** validación de DTO; `201` alta, `200` consultas/edición, `204` baja, `400` entrada/id inválidos, `404` inexistente, `409` conflicto referencial.

### RF-03 — Lotes e inventario

- Implementar CRUD administrativo de lotes y `GET /api/lotes?medicamentoId=&vencidos=false`; `GET /api/lotes/:id` es público.
- Validar medicamento existente, cantidad positiva, código y vencimiento; consultar por medicamento y filtrar vencidos/no vencidos.
- Un lote vencido no aporta stock vendible. La respuesta nunca incluye `costo` a actores no autorizados.

**Aceptación:** alta protegida ADMIN; filtros correctos y entradas inválidas con `400`; medicamento inexistente con `404`.

### RF-04 — Obras sociales

- Implementar CRUD administrativo y listado/consulta pública de campos no sensibles.
- Mostrar únicamente campos no sensibles necesarios para la operación; aplicar descuento configurado al subtotal al vender.

**Aceptación:** respuestas no filtran credenciales, datos personales ni información sensible; descuentos entre 0 y 100 con hasta dos decimales pueden guardarse, descuentos fuera del rango no pasan DTO ni constraint PostgreSQL; no se elimina una obra social referenciada por ventas.

### RF-05 — Venta transaccional

- Implementar `POST /api/ventas` y `GET /api/ventas/:id`.
- Solicitud contiene líneas únicas por medicamento (id, cantidad y recetaPresentada) y `obraSocialId` opcional.
- Validar medicamentos/obra social existentes, receta requerida, cantidad positiva y stock vigente suficiente.
- En una sola transacción, bloquear/serializar el inventario necesario, asignar lotes FEFO vigentes, dividir la cantidad en detalles por lote, descontar stock y crear venta/detalles.
- Calcular subtotal desde precio de medicamento por cantidad; si hay obra social aplicar porcentaje al subtotal y redondear total final a 2 decimales.
- Si falla cualquier línea, revertir venta, detalles y todos los descuentos de stock. Ventas históricas son inmutables.

**Aceptación:** venta válida registra snapshot de precio/importe y detalle de lotes; FEFO elige vencimiento ascendente; insuficiencia responde `409`; lote vencido no se consume; receta faltante responde `400`; inexistencias `404`; cualquier error deja stock y ventas sin cambios parciales; solicitudes simultáneas no venden unidades por encima del stock disponible.

### RF-06 — Contratos HTTP y documentación

- Prefijo `/api`; DTOs de entrada y salida; respuestas y errores coherentes con `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`.
- Publicar Swagger sincronizado con contratos, seguridad, filtros y esquemas.

**Aceptación:** rutas, DTOs y respuestas están documentados y la documentación se genera al arrancar.

## Requisitos no funcionales

- NestJS 11/12, TypeScript estricto, pnpm, TypeORM o Prisma y PostgreSQL; class-validator/class-transformer; JWT; bcrypt/argon2; Swagger; Jest o Vitest con supertest; GitHub Actions.
- Arquitectura controller → service/facade → repository/DAO; no SQL en controllers. Toda entrada/salida pasa por DTOs.
- No usar `any`, `@ts-ignore` ni casts forzados sin justificación escrita.
- Configuración sensible exclusivamente en entorno; `.env.example` no contiene secretos reales.
- Migraciones y seed deben funcionar desde una base vacía. Seed: 4 medicamentos con 1–2 principios activos, 2 lotes por medicamento (al menos uno próximo a vencer), 2 obras sociales con descuentos distintos y 1 venta de ejemplo.

## Requisitos de prueba y criterios de terminado

Para **cada RF**: al menos un test unitario y un e2e; mínimo seis tests totales. Agregar casos de autorización, validación, filtros, FEFO, vencimiento, receta, descuento, stock insuficiente `409`, rollback de venta multiítem y concurrencia.

La entrega funcional queda terminada cuando:

- migraciones y seed corren desde cero;
- todos los endpoints y permisos cumplen esta especificación;
- `pnpm lint`, `pnpm build`, `pnpm test` y `pnpm test:e2e` pasan;
- CI ejecuta los cuatro gates en push y PR;
- README técnico, `.env.example`, colección HTTP, Swagger y `MEMORY.md` están actualizados;
- cada tarea SDD está cubierta por commits separados y la implementación no contiene cambios sin especificar.

## Trazabilidad RF → pruebas

| Requisito | Unitarias mínimas | E2E mínimas |
|---|---|---|
| RF-01 | `AuthService registers new accounts as CLIENTE with a hashed password` (`src/auth/auth.service.spec.ts`) | `enforces real JWT authentication and the ADMIN role` (`test/postgres.e2e-spec.ts`): hash persistido, CLIENTE, rechazo de rol enviado y 401/403 |
| RF-02 | `maps medicines and pagination metadata to the response DTO` (`src/domain/medicamentos/medicamentos.service.spec.ts`) | `searches and paginates persisted medicines through the HTTP contract` (`test/postgres.e2e-spec.ts`) |
| RF-03 | `lists lots using the UTC calendar date and omits internal costs` (`src/domain/lotes/lotes.service.spec.ts`) | `filters persisted lots by medicine and expiration date` y `creates and updates lots using ADMIN authentication and rejects a client` (`test/postgres.e2e-spec.ts`) |
| RF-04 | `returns only public fields for each health fund` y `creates and updates a health fund with a normalized discount` (`src/domain/obras-sociales/obras-sociales.service.spec.ts`) | `validates health fund discount bounds and persists valid CRUD operations`, `enforces discount range constraints directly in PostgreSQL` e historial (`test/postgres.e2e-spec.ts`) |
| RF-05 | `creates a FEFO sale, splitting quantity and applying the health fund discount` (`src/domain/ventas/ventas.service.spec.ts`) | `persists a successful FEFO sale with split lots, discount and stock changes`, rollback y concurrencia (`test/postgres.e2e-spec.ts`) |
| RF-06 | `accepts a sale line without recetaPresentada`, `accepts a boolean prescription flag and rejects non-boolean values` y `rejects duplicate medicine lines and non-positive quantities` (`src/domain/ventas/dto/create-venta.dto.spec.ts`) | `publishes the generated OpenAPI contract for all required resources` (`test/postgres.e2e-spec.ts`), incluye prefijo, seguridad y esquema de receta opcional |

## Fuera de alcance inicial

Docker multi-stage, docker-compose, CD y observabilidad avanzada son bonus; se consideran solo después de cumplir requisitos y gates obligatorios.
