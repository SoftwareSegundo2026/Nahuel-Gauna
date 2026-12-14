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

El workflow [farmacia-ci.yml](../.github/workflows/farmacia-ci.yml) ejecuta instalación congelada, lint, build, unit tests y e2e; además levanta PostgreSQL 16 para migraciones, seed idempotente y pruebas de integración. Como evidencia, el PR #14 terminó con 4/4 checks exitosos: `quality` y `postgres-integration` en `push` y `pull_request` para el commit `4aec821`. Esa evidencia corresponde a ese commit; revisar el run asociado a cualquier commit posterior antes de afirmar que está validado. Para completar la entrega académica, comprobar en GitHub que la protección de `develop` exige ambos jobs, revisar el hash final de `develop` y entregar el enlace del repositorio en Classroom antes del cierre.

### Verificación post-merge (2026-12-14)

- Revisado el merge del PR #15 en `develop`, commit `17d750d` (`Merge pull request #15 from SoftwareSegundo2026/docs/farmacia-final-state`). El [run #30 de Farmacia API CI](https://github.com/SoftwareSegundo2026/Nahuel-Gauna/actions/runs/49278814724) para ese SHA terminó en `Success`: `quality` y `postgres-integration` exitosos.
- En local, sobre `17d750d`, `corepack pnpm install --frozen-lockfile`, lint, build, 29 pruebas unitarias y 10 e2e finalizaron correctamente.
- En una sesión posterior, `corepack pnpm start:dev` inició correctamente. Respondieron con HTTP 200 `/api`, `/api/medicamentos`, `/api/lotes`, `/api/obras-sociales`, `/docs` y `/docs-json`; este último publicó 11 rutas. Se probaron solo lecturas, sin inspeccionar ni modificar datos. Una consulta SQL de solo lectura identificó la base configurada como `farmacia`; por ello no se ejecutaron migraciones, seed, `test:postgres` ni escrituras manuales sobre esa base.
- Nota de diagnóstico: la comprobación previa con el constructor `URL` de Node rechazaba el formato de `DATABASE_URL`, pero el driver de PostgreSQL que usa la aplicación sí conectó y atendió las lecturas. El fallo del parser estándar no demuestra que la configuración del driver sea inválida.
- Para completar pruebas de integración y CRUD/ventas, configurar y confirmar explícitamente una base descartable separada cuyo nombre incluya `test`; ejecutar allí migraciones, seed dos veces y `test:postgres`, y luego probar escrituras/errores HTTP. No apuntar esas operaciones a la base `farmacia` ni a una base compartida o con datos reales.
