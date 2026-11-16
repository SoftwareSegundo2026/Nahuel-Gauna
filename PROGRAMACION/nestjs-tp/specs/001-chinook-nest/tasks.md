# Tareas 001 — API REST del catálogo Chinook en NestJS

> Estado: **aprobadas; implementación y commits por tarea rehechos desde `origin/main` en `feature/tp1-chinook`; pendiente de publicación**
> Spec: `specs/001-chinook-nest/spec.md` · Plan: `specs/001-chinook-nest/plan.md`  
> La secuencia actual contiene commits creados ahora, separados según estas tareas; no representa ni pretende recuperar un historial anterior. Se ejecutarán los gates completos antes de publicar la rama.

## T1 — Preparar pnpm e instalar dependencias aprobadas

**RF/RNF:** RNF-2, RNF-3, RNF-4.  
**Alcance:** verificar Corepack y habilitar el pnpm compatible con el lockfile; instalar `better-sqlite3`, sus tipos de desarrollo, `class-validator`, `class-transformer`, `@nestjs/swagger` y `swagger-ui-express`; conservar pnpm-lock coherente. No tocar el código de dominio.

**Hecho cuando:**
- [x] pnpm está disponible mediante Corepack sin instalar un gestor global innecesario.
- [x] Las dependencias figuran correctamente en manifest y lockfile.
- [x] `pnpm lint`, `pnpm build` y `pnpm test` pasan.
- [x] Se registra un commit local de la tarea; no se publica.

## T2 — Probar conexión SQLite aislada

**RF/RNF:** RNF-1, RNF-2.  
**Alcance:** crear pruebas para apertura, cierre y consultas parametrizadas de una conexión SQLite aislada; implementar provider/módulo compartido y ciclo de vida Nest.

**Hecho cuando:**
- [x] Las pruebas cubren conexión, consulta y cierre.
- [x] La conexión se inyecta por un provider y puede reemplazarse en tests.
- [x] El código mantiene TypeScript estricto e imports ESM `.js`.
- [x] Lint, build y unit pasan.

## T3 — Inicializar la copia de trabajo Chinook

**RF/RNF:** RNF-1, RNF-5.  
**Alcance:** probar y construir la inicialización de una copia persistente configurable desde la base fuente Chinook, activar foreign keys en cada conexión e ignorar la copia y journals runtime en Git. La fuente original no debe modificarse.

**Hecho cuando:**
- [x] La copia se crea solo si no existe y los siguientes arranques conservan los cambios.
- [x] Las tablas y relaciones iniciales esperadas están disponibles.
- [x] Las pruebas prueban que la semilla fuente permanece intacta y que FK está habilitado.
- [x] Lint, build y unit pasan.

## T4 — Validar cuerpos y paginación compartida

**RF:** RF-1, RF-2, RF-8, RF-13.  
**Alcance:** escribir pruebas de query DTO y cuerpos de ejemplo; activar `ValidationPipe` global con whitelist/transform; implementar validación compartida `skip` default 0 y `limit` default 100 con rango 1–100.

**Hecho cuando:**
- [x] Parámetros ausentes usan defaults; valores fraccionarios, no numéricos, negativos y sobre el tope responden 400.
- [x] Campos no admitidos no se persisten.
- [x] Un listado vacío se representa como arreglo vacío.
- [x] Lint, build y unit pasan.

## T5 — Proteger escrituras con clave temporal

**RF/RNF:** RF-12, RNF-5.  
**Alcance:** primero pruebas e2e del acceso; luego guard de autorización por `Authorization: Bearer`, configuración externa sin secreto por defecto en el repo y aplicación solo a POST/PATCH/DELETE.

**Hecho cuando:**
- [x] GET sigue siendo público.
- [x] POST/PATCH/DELETE sin clave o con clave errónea responden 401 y no alteran datos.
- [x] Clave válida permite llegar a la lógica de la ruta.
- [x] No se loguea ni devuelve el secreto; test e2e, lint y build pasan.

## T6 — Publicar documentación OpenAPI

**RF/RNF:** RNF-4.  
**Alcance:** probar disponibilidad del documento OpenAPI y Swagger UI; configurar su ruta y esquemas comunes. Los tags y modelos específicos se completan junto con cada recurso.

**Hecho cuando:**
- [x] El documento OpenAPI y la UI responden correctamente.
- [x] Se documenta el esquema de error/autorización común sin exponer claves.
- [x] E2E, lint y build pasan.

## T7 — Lecturas y alta de artistas

**RF:** RF-1, RF-3, RF-4, RF-13.  
**Alcance:** pruebas de repository/service/e2e; DTO de creación; list/get/create con orden por id y paginación.

**Hecho cuando:**
- [x] Lista paginada y detalle existente funcionan; IDs inválidos/no existentes dan 400/404.
- [x] POST válido autenticado devuelve 201 y recurso persistido.
- [x] OpenAPI describe las rutas y DTOs de artistas.
- [x] Tests, lint y build pasan.

## T8 — Actualizar y eliminar artistas

**RF:** RF-8, RF-9, RF-10, RF-11.  
**Alcance:** escribir pruebas unit/e2e; implementar PATCH parcial y DELETE de artista sin álbumes; el caso con álbumes se prueba como 409 en T14.

**Hecho cuando:**
- [x] PATCH conserva campos omitidos y actualiza campos enviados; ID inexistente da 404.
- [x] DELETE sin dependientes responde 204 sin cuerpo.
- [x] OpenAPI describe PATCH/DELETE.
- [x] Tests, lint y build pasan.

## T9 — CRUD completo de géneros

**RF:** RF-1, RF-3, RF-6, RF-8, RF-9, RF-10, RF-13.  
**Alcance:** pruebas primero; DTOs, repository, service, controller y OpenAPI de géneros, con paginación y operaciones CRUD.

**Hecho cuando:**
- [x] List/get/create/PATCH/DELETE satisfacen el contrato y sus estados HTTP.
- [x] PATCH es parcial; lista vacía y validación tienen cobertura.
- [x] Tests, lint y build pasan; e2e de rutas.

## T10 — Lecturas y alta de álbumes enriquecidos

**RF:** RF-1, RF-3, RF-5, RF-13.  
**Alcance:** pruebas primero; repository/service/controller/DTO para lista, detalle y creación de álbum con `artistName`.

**Hecho cuando:**
- [x] Las respuestas incluyen `artistId` y el nombre correcto, comprobado por valor.
- [x] ArtistId inexistente da 400 y no crea álbum.
- [x] Lista paginada, detalle, alta y OpenAPI de álbumes están probados.
- [x] Tests e2e, lint y build pasan.

## T11 — Actualizar y eliminar álbumes

**RF:** RF-8, RF-9, RF-10, RF-11.  
**Alcance:** pruebas primero; PATCH parcial; DELETE correcto sin dependientes y conversión a 409 cuando una pista referencie el álbum.

**Hecho cuando:**
- [x] PATCH conserva datos omitidos y valida artista nuevo.
- [x] DELETE libre devuelve 204; DELETE referenciado devuelve 409 y preserva el álbum.
- [x] OpenAPI refleja PATCH/DELETE.
- [x] Tests, lint y build pasan.

## T12 — Lecturas y alta de pistas enriquecidas

**RF:** RF-1, RF-3, RF-7, RF-13.  
**Alcance:** pruebas primero; DTOs/repository/service/controller para lista, detalle y alta de pistas; enriquecer con título de álbum, género y tipo de medio.

**Hecho cuando:**
- [x] Se comprueban por valor `albumTitle`, `genreName` y `mediaTypeName`.
- [x] MediaType existente es obligatorio; álbum/género opcionales respetan null; IDs relacionados inexistentes dan 400.
- [x] Respuestas no exponen columnas ajenas al contrato.
- [x] Tests e2e, lint y build pasan; OpenAPI describe pistas.

## T13 — Actualizar y eliminar pistas

**RF:** RF-8, RF-9, RF-10, RF-11.  
**Alcance:** pruebas primero; PATCH parcial con relaciones; DELETE libre y conflicto cuando una referencia de la base lo impide.

**Hecho cuando:**
- [x] PATCH actualiza únicamente los campos enviados y recalcula relaciones enriquecidas.
- [x] Relaciones inválidas responden 400 sin mutación.
- [x] DELETE libre da 204; DELETE referenciado da 409 sin pérdida de datos.
- [x] Tests e2e, lint, build y OpenAPI pasan.

## T14 — Cerrar contrato e integridad de catálogo

**RF/RNF:** RF-1…RF-13, RNF-1…RNF-7.  
**Alcance:** agregar pruebas de integración que falten para claves, errores y relaciones del catálogo; resolver las FKs de Chinook de forma consistente, sincronizar OpenAPI y actualizar memoria/checklist. No agregar funcionalidad de búsqueda ni recursos nuevos.

**Hecho cuando:**
- [x] Todos los RF tienen trazabilidad a tests automatizados y endpoints con cobertura e2e principal.
- [x] 400/401/404/409 no dejan mutaciones parciales; respuestas enriquecidas y límites están probados.
- [x] Swagger representa las rutas reales y los cuatro gates completos pasan: `pnpm lint`, `pnpm build`, `pnpm test`, `pnpm test:e2e`.
- [x] Checklist y MEMORY del proyecto reflejan el estado real.
- [x] El commit local de cierre usa el mensaje `trabajo practico nº 1`.

## Versionado

El proyecto TP todavía no tenía archivos versionados en el repositorio raíz. Esta rama parte de `origin/main` y añade el proyecto mediante commits creados ahora, alineados a T1–T14. No incluye dependencias instaladas, secretos, la base runtime ni otros directorios de `PROGRAMACION`. La rama se publicará solo después de que pasen los gates completos.
