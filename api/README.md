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
2. Desde esta carpeta, instalar dependencias con `corepack pnpm install --ignore-scripts`.
3. Crear la base de datos configurada en `DATABASE_URL`.
4. Ejecutar `corepack pnpm migration:run` y `corepack pnpm seed`.
5. Iniciar con `corepack pnpm start:dev`.
6. API: `http://localhost:3000/api`; Swagger: `http://localhost:3000/docs`.

El seed crea 4 medicamentos con principios activos, 2 lotes por medicamento (uno próximo a vencer), 2 obras sociales y una venta. Para provisionar el administrador, definir `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env` antes del seed. El registro HTTP público solo crea usuarios CLIENTE.

## Migraciones, build y pruebas

- `corepack pnpm migration:run`
- `corepack pnpm migration:revert`
- `corepack pnpm seed`
- `corepack pnpm lint`
- `corepack pnpm build`
- `corepack pnpm test`
- `corepack pnpm test:e2e`

La suite `corepack pnpm test:postgres` requiere una base PostgreSQL de pruebas con migraciones y seed previos. El workflow de CI levanta PostgreSQL 16 desechable, aplica migraciones, ejecuta el seed dos veces y corre las pruebas de integración de JWT/roles, rollback y concurrencia. Para ejecutarla localmente, definir `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`; luego correr `migration:run`, `seed` dos veces y `test:postgres`. No apuntar esta suite a una base con datos de uso real.

Las ventas usan FEFO: seleccionan lotes vigentes por fecha de vencimiento ascendente, reparten unidades entre lotes cuando es necesario y bloquean las filas de inventario dentro de una transacción PostgreSQL. Precio, porcentaje aplicado y totales quedan registrados como valores históricos; si una validación o escritura falla, la transacción revierte todo. Las ventas solo se consultan y no tienen endpoints de edición o borrado. Los detalles de contrato y decisiones que completan vacíos de la consigna están en `specs/001-farmacia/spec.md`.

## Esquema inicial

- `Medicamento` ↔ `PrincipioActivo`: relación N-N.
- `Medicamento` → `Lote`: relación 1-N.
- `Venta` → `DetalleVenta`: relación 1-N.
- `ObraSocial` → `Venta`: relación 1-N opcional.
- `Usuario`: credenciales hasheadas y rol ADMIN/CLIENTE.

El diagrama DER se completará junto con las entidades restantes y endpoints en evolución.

## Endpoints implementados hasta ahora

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
| `GET` | `/api/obras-sociales` | Público | Lista nombre y descuento, sin relaciones internas |
| `POST` | `/api/ventas` | ADMIN | Registra venta, valida receta y aplica FEFO/obra social en una transacción |
| `GET` | `/api/ventas/:id` | Público | Consulta importes históricos y lotes consumidos |

La respuesta de lotes no expone el costo interno. En el listado, `vencidos=false` (predeterminado) muestra lotes con vencimiento desde hoy; `vencidos=true` muestra los que vencieron antes de hoy, usando la fecha UTC del servidor. La respuesta pública de obras sociales incluye solo `id`, `nombre` y `descuento`; no serializa ventas ni otros datos internos. La migración y el seed se ejecutan y verifican en el job PostgreSQL de CI; todavía no se ha confirmado su resultado en GitHub para esta rama.
