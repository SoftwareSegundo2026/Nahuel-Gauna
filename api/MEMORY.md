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
- En la verificación local de diciembre de 2026 no hubo una base descartable `*_test` disponible ni se ejecutó `test:postgres`; no usar `farmacia` para esa suite. El workflow configura PostgreSQL 16 descartable en CI, pero cada resultado debe verificarse en Actions para el commit correspondiente.
- Nota histórica: al momento de este registro inicial, el alcance funcional estaba integrado, pero faltaban verificar CI, protección de rama y Classroom. Estado final al 14/12/2026: merge `a64f233` (PR #18) integrado en `develop`, run #41 verde y ruleset de `develop` activo; Classroom solo se registra como entregado si el alumno lo confirma.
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

## Verificación PostgreSQL (registro histórico)

- Confirmado el merge de ventas en `origin/develop` (`cc89538`), actualizado `develop` con fast-forward y creada `feature/farmacia-verificacion-db`.
- Agregado `test:postgres` con integración contra PostgreSQL real: valida fixture del seed, JWT/roles, rollback total ante fallo posterior y dos ventas concurrentes contra stock insuficiente.
- CI ahora levanta PostgreSQL 16 desechable, aplica migración, ejecuta seed dos veces y corre la suite de integración.
- Gates locales estándar pasan: lint, build, 20 unitarias y 10 e2e; la compilación TypeScript del proyecto también pasa. No se pudo ejecutar PostgreSQL localmente: `pg_isready` responde, pero falta rol `nahuel` y sudo requiere contraseña. El resultado de la suite DB queda pendiente del job CI.
- El primer CI del PR #9 pasó `quality`, pero falló `postgres-integration` al crear un CHECK que PostgreSQL validaba contra filas antiguas del seed. Se corrigió con `CHECK (...) NOT VALID`; el segundo commit tuvo 4/4 checks exitosos y el PR #9 se integró en `develop` como `c896db8`.

## Cierre de entrega previo (registro histórico)

- En `feature/farmacia-cierre-entrega`, creada desde `develop` actualizado a `c896db8`, se completó el DER Mermaid del README y se aclararon setup, suite PostgreSQL y entrega académica.
- Se añadió prueba de integración OpenAPI para documentar y verificar las rutas públicas/administrativas; requiere que el próximo CI PostgreSQL la ejecute.
- Actualizado `tasks.md`: persistencia, seed, auth real y transacción se marcan verificados por CI; T-020/T-024/T-025 permanecen abiertos hasta ejecutar el nuevo caso OpenAPI, revisar la protección de `develop` y confirmar arranque local con configuración disponible.
- Archivos `.env` reales no están versionados; solo `.env.example` contiene valores de ejemplo. La protección de rama en settings de GitHub no se ha verificado desde la interfaz.

## Cierre CRUD y cobertura RF (diciembre de 2026)

- PR #13 integró en `develop` el CRUD de lotes/obras sociales, la migración de límites de descuento y el contrato de receta opcional. En la revisión del PR se observaron 4/4 checks exitosos.
- PR #14 integró la cobertura trazable RF-01..RF-06 (incluye búsqueda/paginación y filtros con PostgreSQL, constraints de descuento, venta FEFO exitosa y validación del DTO). La rama pasó localmente lint, build, 29 unitarias y 10 e2e.
- PR #14 tuvo 4/4 checks exitosos: `quality` y `postgres-integration` tanto en el evento `push` como en `pull_request`; ambos jobs del run de PR terminaron correctamente. La suite PostgreSQL no se ejecutó localmente por falta de una base descartable.
- Actions mostró advertencias no bloqueantes: `actions/checkout@v4`, `actions/setup-node@v4` y `pnpm/action-setup@v4` declaran runtime Node.js 20, que GitHub está forzando a Node.js 24. Revisar versiones de acciones antes de que venza la compatibilidad; los checks actuales pasaron.
- Estado de base consultado antes de este cierre: `develop` actualizado al merge del PR #14 (`9b84b0d`). Branch protection y entrega Classroom permanecen como tareas externas no verificadas.

## Verificación post-merge (14 de diciembre de 2026)

- El usuario confirmó el merge del PR #15; se actualizó localmente `develop` por fast-forward a `17d750d` y se creó la rama `docs/farmacia-post-merge-verification` desde ese SHA.
- Para `17d750d`, el run #30 de Farmacia API CI terminó exitosamente con `quality` y `postgres-integration` verdes: https://github.com/SoftwareSegundo2026/Nahuel-Gauna/actions/runs/49278814724.
- La validación local con pnpm 12.21.0 pasó: instalación congelada, lint, build, 8 suites/29 unit tests y 6 suites/10 e2e.
- En una sesión posterior, `corepack pnpm start:dev` inició correctamente; GET a `/api`, `/api/medicamentos`, `/api/lotes`, `/api/obras-sociales`, `/docs` y `/docs-json` respondieron HTTP 200 (11 rutas OpenAPI). Se mantuvo la prueba en modo lectura.
- El parser `URL` estándar de Node rechazó la forma del `DATABASE_URL`, pero TypeORM/pg sí conectó. Una consulta `SELECT` confirmó solo la identidad de la base (`farmacia`, rol `nahuel`); no se ejecutaron migraciones, seed, pruebas PostgreSQL ni escrituras manuales por seguridad.
- Corrección explícita del registro anterior: la API sí arranca y las lecturas locales funcionan; el diagnóstico previo de URL no impedía la conexión del driver. La integración y el smoke CRUD/ventas se completaron después únicamente en una DB descartable `*_test`, no en `farmacia`.

### Ampliación: pruebas con base descartable

- Se creó `farmacia_test` con owner `nahuel`, sin tocar la base `farmacia`. Se aplicaron migraciones y se corrió el seed dos veces; la suite PostgreSQL local pasó 14/14.
- Para la suite se usó una URI PostgreSQL estándar temporal con el socket local codificado como query; no se modificó `.env`. El primer intento con la URI no estándar de `.env` fue rechazado por el guard `new URL()` de la suite, aunque el driver `pg` sí la aceptaba.
- API iniciada contra `farmacia_test`; smoke test: seis rutas GET/API/Swagger dieron 200; ADMIN login 201; ciclo de CRUD medicamento 201/200/200/204; búsqueda/paginación 200; CLIENTE recibió 403 al intentar escribir.
- No se ejecutaron migraciones, seeds ni escrituras contra `farmacia`. El seed muestra una advertencia deprecada de `pg` y la prueba de rollback imprime el error SQL esperado; la suite terminó verde.

### Verificación manual de flujos HTTP (14 de diciembre de 2026)

- Se recorrieron manualmente los flujos principales descritos en `requests.http`, sustituyendo correos/IDs estáticos por fixtures únicos en `farmacia_test`.
- Auth/roles: login ADMIN y registro CLIENTE 201; escritura anónima 401 y de CLIENTE 403.
- Lotes: alta, detalle, edición y baja de lote no vendido; filtros vencido/no vencido; costo interno ausente de la respuesta.
- Obras sociales: alta/listado/detalle/edición/baja de cobertura no referenciada; descuento fuera de rango 400.
- Ventas: alta y consulta 201/200; FEFO repartió 5 unidades en dos lotes (2+3), aplicó snapshot de descuento 15% y total 4250 sobre subtotal 5000; stock persistido comprobado. Lote vendido y cobertura referenciada rechazaron mutación/baja con 409.
- Casos límite: receta requerida omitida 400 y stock insuficiente 409. No se hicieron escrituras contra `farmacia`.
- Se limpiaron en `farmacia_test` los fixtures manuales identificados por prefijos `Manual*`/`MAN-*`. Antes de esa limpieza, `test:postgres` falló únicamente en la aserción seed (esperaba 2 obras sociales y había datos manuales); luego de limpiar, correr seed dos veces y repetir la suite, pasó 14/14. La suite espera el seed mínimo sin fixtures adicionales.

### Cierre final y protección de develop (14 de diciembre de 2026)

- El usuario hizo público el repositorio y se creó el ruleset `Protect develop — PR and CI required`; Settings muestra enforcement `Active`, dirigido únicamente a `develop`, sin bypass actors.
- Reglas activas verificadas en la configuración: requerir pull request; requerir los status checks de GitHub Actions `quality` y `postgres-integration`; bloquear force-push y restringir borrado. Se dejaron 0 aprobaciones obligatorias para no impedir el flujo individual del proyecto.
- El PR #17 fue integrado en `develop` mediante el commit `ee4e8c6b604ca02d2e8f322aa6953f291c4f4ff1`. El run #38 de Farmacia API CI finalizó exitosamente para ese SHA, con `quality` y `postgres-integration` verdes.
- Revisión local de secretos, de alcance acotado: entre los paths versionados que parecían de entorno/credenciales solo aparece `api/.env.example`, con placeholders; `.env` está excluido por `.gitignore`. Una búsqueda de marcadores comunes no reportó otros paths. No se realizó un análisis especializado del historial completo ni se inspeccionó el `.env` ignorado.
- La evidencia histórica local de gates y pruebas HTTP/PostgreSQL descrita arriba corresponde a la revisión sobre `17d750d` y a la rama posterior con el mismo código de aplicación; no debe atribuirse como ejecución local sobre el merge documental `ee4e8c6`. El CI #38 sí corresponde al merge `ee4e8c6`.
- Cierre documental final: PR #18 integró las correcciones de estado en `develop` como `a64f233`; el run #41 pasó `quality` y `postgres-integration`. El resumen vigente del estado del proyecto está en la primera sección de esta memoria.
