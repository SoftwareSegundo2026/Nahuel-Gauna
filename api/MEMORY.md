# Memoria de implementación — TP Final Farmacia

## Proceso y decisiones

- La consigna original está en `../Programacion-Final/`; mantenerla intacta.
- Aplicación nueva en `/api` según la ubicación permitida por el README de la consigna.
- El usuario aprobó los supuestos de contrato detallados en `specs/001-farmacia/spec.md`. Son decisiones de diseño para vacíos de la consigna, no citas literales.
- Mantener SDD, actualizar esta memoria y hacer commits aislados por tarea.

## Uso de IA

Se utiliza GitHub Copilot como asistente para analizar la consigna, planificar tareas, proponer e implementar código y pruebas. El estudiante debe revisar, ejecutar y comprender cada línea antes de entregarla.

## Registro de tareas

- Inicio: revisión completa de README, DOMINIO, RUBRICA y ENTREGA; ausencia de implementación de farmacia confirmada en el workspace.
- La rama inicial `feature/farmacia-initial` se integró en `develop`; posteriormente también se integró la feature de lotes mediante el PR #6.
- Base inicial: scaffold NestJS 11, configuración TypeORM/PostgreSQL, seis entidades de dominio más Usuario y migración inicial, seed, registro/login JWT, guards de rol, algoritmo FEFO puro, CRUD/listado de medicamentos, filtros, Swagger, validación global, CI y colección HTTP inicial.
- Verificación base histórica: al inicio pasaban lint/build, 8 unitarias y 4 e2e. La instalación congelada funciona con `pnpm install --frozen-lockfile --ignore-scripts`; el script opcional de `@scarf/scarf` queda explícitamente deshabilitado en `pnpm-workspace.yaml`.
- El usuario local no puede autenticar contra PostgreSQL (no existe rol `nahuel` y sudo a `postgres` solicita contraseña); por eso se usa PostgreSQL 16 desechable en GitHub Actions para las pruebas reales.
- El alcance obligatorio de API ya está implementado. El cierre final se considera pendiente hasta que el último CI pase, se revise la protección de `develop` y se entregue el enlace/hash en Classroom.
- Commits de la feature hasta la fecha: SDD `5017e59`, scaffolding `b108570`, modelo/migración `e3342c2`, auth `676de0a`, FEFO `4913cca`, CRUD medicamentos `350703c`, CI `7c9030d`, documentación/requests `4e59431`.

## Tarea completada: endpoint de lotes

- Se actualizó `develop` con `git pull --ff-only origin develop` y se creó `feature/farmacia-lotes` desde ese estado.
- Implementación: DTOs, repository, service, controller y módulo NestJS para `POST /api/lotes` y `GET /api/lotes`; escritura requiere ADMIN, lectura es pública. El DTO de salida excluye `costo`; se valida medicamento existente/código único; listado ordena por vencimiento y filtra `vencidos` respecto a la fecha UTC del servidor.
- Verificación completa de la tarea: lint y build pasan; 13 pruebas unitarias (5 suites) y 6 e2e (4 suites) pasan. PostgreSQL real sigue sin validación por la limitación local de credenciales registrada arriba.

## Tarea completada: consulta de obras sociales

- El usuario integró la feature de lotes: `origin/develop` contiene el merge `a246f8b`. Se actualizó `develop` con fast-forward y se creó `feature/farmacia-obras-sociales`.
- Implementación RF-04: `GET /api/obras-sociales` público, ordenado por nombre, con DTO de salida acotado a `id`, `nombre` y `descuento`; no se serializan ventas ni relaciones internas.
- Añadidas pruebas unitarias/e2e, README y request HTTP. Suite completa pasa en esta rama: lint, build, 15 pruebas unitarias (6 suites) y 7 e2e (5 suites). La conexión PostgreSQL real sigue pendiente de credenciales locales.
- La rama `feature/farmacia-obras-sociales` está preparada localmente; no hacer push ni merge automáticamente. Esperar a que el usuario solicite el push.

## Tarea completada: ventas (PR #8)

- Confirmado que el PR #7 de obras sociales ya estaba integrado (`ecf1af4`); `develop` se actualizó con fast-forward y se creó `feature/farmacia-ventas` desde esa base. El usuario integró la feature por PR #8 (`cc89538`).
- Implementados `POST /api/ventas` (solo ADMIN) y `GET /api/ventas/:id`, DTOs, service/repository/module e integración en `AppModule`.
- La creación valida medicamentos, obra social, receta y stock; bloquea lotes vigentes con `pessimistic_write`, los ordena por FEFO, descuenta y persiste venta/detalles en una misma transacción. Los detalles guardan precio unitario histórico y las cabeceras porcentaje/subtotal/total.
- Pruebas de ventas: FEFO multi-lote, descuento, receta, falta de stock, fallo de línea posterior sin escrituras, consulta 404 y contratos HTTP/validación. Suite completa aprobada: lint, build, 20 pruebas unitarias y 10 e2e.
- La persistencia transaccional y concurrencia no se habían ejercitado localmente por falta de rol PostgreSQL `nahuel`; la rama siguiente agrega una suite PostgreSQL dedicada en CI.

## Verificación PostgreSQL en curso

- Confirmado el merge de ventas en `origin/develop` (`cc89538`), actualizado `develop` con fast-forward y creada `feature/farmacia-verificacion-db`.
- Agregado `test:postgres` con integración contra PostgreSQL real: valida fixture del seed, JWT/roles, rollback total ante fallo posterior y dos ventas concurrentes contra stock insuficiente.
- CI ahora levanta PostgreSQL 16 desechable, aplica migración, ejecuta seed dos veces y corre la suite de integración.
- Gates locales estándar pasan: lint, build, 20 unitarias y 10 e2e; la compilación TypeScript del proyecto también pasa. No se pudo ejecutar PostgreSQL localmente: `pg_isready` responde, pero falta rol `nahuel` y sudo requiere contraseña. El resultado de la suite DB queda pendiente del job CI.
- El primer CI del PR #9 pasó `quality`, pero falló `postgres-integration` al crear un CHECK que PostgreSQL validaba contra filas antiguas del seed. Se corrigió con `CHECK (...) NOT VALID`; el segundo commit tuvo 4/4 checks exitosos y el PR #9 se integró en `develop` como `c896db8`.

## Cierre de entrega en curso

- En `feature/farmacia-cierre-entrega`, creada desde `develop` actualizado a `c896db8`, se completó el DER Mermaid del README y se aclararon setup, suite PostgreSQL y entrega académica.
- Se añadió prueba de integración OpenAPI para documentar y verificar las rutas públicas/administrativas; requiere que el próximo CI PostgreSQL la ejecute.
- Actualizado `tasks.md`: persistencia, seed, auth real y transacción se marcan verificados por CI; T-020/T-024/T-025 permanecen abiertos hasta ejecutar el nuevo caso OpenAPI, revisar la protección de `develop` y confirmar arranque local con configuración disponible.
- Archivos `.env` reales no están versionados; solo `.env.example` contiene valores de ejemplo. La protección de rama en settings de GitHub no se ha verificado desde la interfaz.
