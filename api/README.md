# API de Farmacia

API REST para el TP final de Programación. La consigna original se conserva en `../Programacion-Final/`.

## Stack

NestJS 11, TypeScript estricto, pnpm, TypeORM, PostgreSQL, class-validator/class-transformer, JWT, bcryptjs, Swagger y Jest/supertest.

## Requisitos locales

- Node.js 22 o compatible.
- pnpm (este repo se instala con `corepack pnpm`).
- PostgreSQL accesible mediante `DATABASE_URL`.

## Configuración y ejecución

1. Copiar `.env.example` a `.env` y configurar `DATABASE_URL` y un `JWT_SECRET` aleatorio y largo. No subir `.env`.
2. Desde esta carpeta, instalar dependencias con `corepack pnpm install --frozen-lockfile --ignore-scripts`.
3. Crear la base de datos configurada en `DATABASE_URL`.
4. Ejecutar `corepack pnpm migration:run` y `corepack pnpm seed`.
5. Iniciar con `corepack pnpm start:dev`.
6. API: `http://localhost:3000/api`; Swagger: `http://localhost:3000/docs`.

El seed crea 4 medicamentos con principios activos, 2 lotes por medicamento (uno próximo a vencer), 2 obras sociales y 1 venta de ejemplo; es idempotente y se ejecuta dos veces en CI. Para provisionar el administrador, definir `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env` antes del seed. El registro HTTP público solo crea usuarios CLIENTE.

## Migraciones, build y pruebas

- `corepack pnpm migration:run`
- `corepack pnpm migration:revert`
- `corepack pnpm seed`
- `corepack pnpm lint`
- `corepack pnpm build`
- `corepack pnpm test`
- `corepack pnpm test:e2e`
- `corepack pnpm test:postgres` (suite real con migración/seed, PostgreSQL y credenciales de ADMIN de prueba)

La suite `corepack pnpm test:postgres` requiere una base PostgreSQL descartable con migraciones y seed previos. El workflow de CI levanta PostgreSQL 16, aplica migraciones, ejecuta el seed dos veces y corre las pruebas de integración de OpenAPI, autenticación/roles, CRUD y filtros, límites de descuento en PostgreSQL, venta FEFO exitosa, rollback y concurrencia. Para ejecutarla localmente, definir `DATABASE_URL` (su nombre debe incluir `test`), `JWT_SECRET`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`; luego correr `migration:run`, `seed` dos veces y `test:postgres`. La suite rechaza bases cuyo nombre no incluya `test`. Nunca apuntar las pruebas a una base con datos de uso real. El estado del último run de CI debe confirmarse en GitHub Actions; que el workflow esté configurado no demuestra por sí solo que un run haya pasado.

Las ventas usan FEFO: seleccionan lotes vigentes por fecha de vencimiento ascendente, reparten unidades entre lotes cuando es necesario y bloquean las filas de inventario dentro de una transacción PostgreSQL. Precio, porcentaje aplicado y totales quedan registrados como valores históricos; si una validación o escritura falla, la transacción revierte todo. Las ventas solo se consultan y no tienen endpoints de edición o borrado. Los detalles de contrato y decisiones que completan vacíos de la consigna están en `specs/001-farmacia/spec.md`.

## Diagrama entidad-relación

```mermaid
erDiagram
	MEDICAMENTO {
		int id PK
		string nombre
		decimal precio
		boolean requiereReceta
	}
	PRINCIPIO_ACTIVO {
		int id PK
		string nombre UK
	}
	MEDICAMENTO_PRINCIPIO_ACTIVO {
		int medicamento_id PK, FK
		int principio_activo_id PK, FK
	}
	LOTE {
		int id PK
		string codigo UK
		int cantidad
		date fechaVencimiento
		decimal costo "interno, no se expone"
		int medicamentoId FK
	}
	OBRA_SOCIAL {
		int id PK
		string nombre UK
		decimal descuento "porcentaje"
	}
	VENTA {
		int id PK
		datetime fecha
		decimal subtotal
		decimal descuentoAplicado "porcentaje histórico"
		decimal total
		int obraSocialId FK "opcional"
	}
	DETALLE_VENTA {
		int id PK
		int cantidad
		decimal precioUnitario "snapshot histórico"
		int ventaId FK
		int loteId FK
	}
	USUARIO {
		int id PK
		string email UK
		string password_hash "hash"
		enum role "ADMIN o CLIENTE"
	}

	MEDICAMENTO ||--o{ LOTE : contiene
	MEDICAMENTO ||--o{ MEDICAMENTO_PRINCIPIO_ACTIVO : asocia
	PRINCIPIO_ACTIVO ||--o{ MEDICAMENTO_PRINCIPIO_ACTIVO : integra
	VENTA ||--|{ DETALLE_VENTA : incluye
	LOTE ||--o{ DETALLE_VENTA : consumido_en
	OBRA_SOCIAL o|--o{ VENTA : aplica
```

La migración inicial materializa estas relaciones en PostgreSQL. Las bajas de medicamentos/lotes/obras sociales referenciados se restringen para conservar el historial de ventas.

## Endpoints de la API

| Método | Ruta | Acceso | Estado |
|---|---|---|---|
| `GET` | `/api` | Público | Estado del servicio |
| `POST` | `/api/auth/register` | Público | Registro CLIENTE y emisión JWT |
| `POST` | `/api/auth/login` | Público | Validación de credenciales y emisión JWT |
| `GET` | `/api/medicamentos` | Público | Búsqueda, filtro receta, orden y paginación |
| `POST` | `/api/medicamentos` | ADMIN | Alta con principios activos |
| `GET` | `/api/medicamentos/:id` | Público | Detalle con lotes |
| `PUT` | `/api/medicamentos/:id` | ADMIN | Edición |
| `DELETE` | `/api/medicamentos/:id` | ADMIN | Baja; conflicto si existen lotes |
| `POST` | `/api/lotes` | ADMIN | Alta de lote asociado a medicamento |
| `GET` | `/api/lotes?medicamentoId=&vencidos=false` | Público | Consulta por medicamento/estado de vencimiento |
| `GET` | `/api/lotes/:id` | Público | Consulta un lote sin exponer costo |
| `PUT` | `/api/lotes/:id` | ADMIN | Actualiza lote si no tiene ventas históricas |
| `DELETE` | `/api/lotes/:id` | ADMIN | Elimina lote si no tiene ventas históricas |
| `POST` | `/api/obras-sociales` | ADMIN | Crea una cobertura con descuento de 0 a 100% |
| `GET` | `/api/obras-sociales` | Público | Lista nombre y descuento, sin relaciones internas |
| `GET` | `/api/obras-sociales/:id` | Público | Consulta una cobertura por ID |
| `PUT` | `/api/obras-sociales/:id` | ADMIN | Actualiza cobertura para ventas futuras |
| `DELETE` | `/api/obras-sociales/:id` | ADMIN | Elimina si no está asociada a ventas |
| `POST` | `/api/ventas` | ADMIN | Registra venta, valida receta y aplica FEFO/obra social en una transacción |
| `GET` | `/api/ventas/:id` | Público | Consulta importes históricos y lotes consumidos |

La respuesta de lotes no expone el costo interno. En el listado, `vencidos=false` (predeterminado) muestra lotes con vencimiento desde hoy; `vencidos=true` muestra los que vencieron antes de hoy, usando la fecha UTC del servidor. Un lote usado en una venta no se puede modificar ni eliminar, para preservar la auditoría. La respuesta pública de obras sociales incluye solo `id`, `nombre` y `descuento`; no serializa ventas ni otros datos internos. Los descuentos admiten valores entre 0 y 100 con hasta dos decimales. Cambiar una obra social afecta ventas futuras; las ventas existentes conservan el porcentaje histórico aplicado. No se puede borrar una obra social referenciada por ventas. El indicador `recetaPresentada` es opcional para medicamentos sin receta; si requiere receta, su omisión o valor falso provoca `400`.

La suite PostgreSQL contiene comprobaciones de migración/seed, OpenAPI, autorización, CRUD/filtros, restricciones de rango, venta FEFO, rollback y concurrencia. La ejecución local estándar no requiere base de datos, pero `test:postgres` sí; revisar el resultado del job `postgres-integration` del último commit en GitHub Actions antes de afirmar que esa versión quedó validada en CI.

## CI y entrega

El workflow [farmacia-ci.yml](../.github/workflows/farmacia-ci.yml) ejecuta instalación congelada, lint, build, unit tests y e2e; además levanta PostgreSQL 16 para migraciones, seed idempotente y pruebas de integración. Como evidencia histórica, el PR #14 terminó con 4/4 checks exitosos (`quality` y `postgres-integration` en `push` y `pull_request`) para `4aec821`; para el resultado más reciente, ver el cierre actualizado abajo.

**Cierre actualizado (14 de diciembre de 2026):** el PR #18 quedó integrado en `develop` como `a64f2336dd912986290cb2db20b7c6158c975424`; el [run #41 de Farmacia API CI](https://github.com/SoftwareSegundo2026/Nahuel-Gauna/actions/runs/49298152468) terminó con `quality` y `postgres-integration` exitosos. En GitHub Settings está activo el ruleset `Protect develop — PR and CI required`, dirigido a `develop`, con PR obligatorio, esos dos checks requeridos, force-push bloqueado y borrado restringido (0 aprobaciones obligatorias). La auditoría local de secretos fue acotada a paths versionados y patrones comunes: `.env.example` tiene placeholders, `.env` está ignorado y no se reportaron otros archivos coincidentes; no se analizó exhaustivamente el historial. Hash final de `develop`: `a64f233`.

### Verificación post-merge (2026-12-14)

- Revisado el merge del PR #15 en `develop`, commit `17d750d` (`Merge pull request #15 from SoftwareSegundo2026/docs/farmacia-final-state`). El [run #30 de Farmacia API CI](https://github.com/SoftwareSegundo2026/Nahuel-Gauna/actions/runs/49278814724) para ese SHA terminó en `Success`: `quality` y `postgres-integration` exitosos.
- En local, sobre `17d750d`, `corepack pnpm install --frozen-lockfile`, lint, build, 29 pruebas unitarias y 10 e2e finalizaron correctamente.
- Se creó la base local aislada `farmacia_test`, propiedad de `nahuel`, sin modificar `farmacia`. Se ejecutaron las migraciones, el seed dos veces y `test:postgres`: 14/14 pruebas pasaron. El seed emitió una advertencia deprecada de `pg` no bloqueante; la suite registra como esperado el error SQL de una prueba de rollback.
- La API arrancó con `DATABASE_URL` temporal dirigida a `farmacia_test` (no se cambió `.env`). GET a `/api`, `/api/medicamentos`, `/api/lotes`, `/api/obras-sociales`, `/docs` y `/docs-json` respondieron 200; OpenAPI publicó 11 rutas.
- Smoke test HTTP con fixtures descartables: login ADMIN 201, alta/consulta/edición/baja de medicamento 201/200/200/204, búsqueda/paginación 200 y rechazo de escritura para CLIENTE 403. No se hicieron escrituras en `farmacia`.
- Prueba manual ampliada de la colección `.http` (con IDs y datos únicos, no los IDs estáticos del ejemplo): registro CLIENTE 201, escritura sin autenticación 401 y como CLIENTE 403; CRUD de lotes 201/200/204, detalle y filtros de vencimiento; CRUD de obra social 201/200/200/204 y descuento 101 rechazado con 400; venta 201/consulta 200 con FEFO repartido 2+3, descuento snapshot 15% y total 4250; edición de lote y baja de cobertura con historial bloqueadas 409; falta de receta rechazada 400 y stock insuficiente 409. Se verificó la actualización del stock.
- Los fixtures manuales `Manual*`/`MAN-*` se limpiaron de `farmacia_test`. Una ejecución de `test:postgres` con fixtures adicionales falló 1 de 14 por la aserción del seed (espera exactamente dos obras sociales y una venta); tras limpiar los datos manuales, repetir el seed y correr de nuevo la suite, pasó 14/14. Para repetir integración, usar una base recién sembrada o limpiar los fixtures manuales primero.
- La URI temporal estándar se armó con el socket local en la query (`host=%2Fvar%2Frun%2Fpostgresql`) para que tanto `pg` como el guard de URI de `test:postgres` la aceptaran. Nunca apuntar las migraciones/pruebas destructivas a una base compartida o con datos reales.
