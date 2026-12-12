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
- Rama de trabajo: `feature/farmacia-initial`, creada desde `main`. Se está preparando `develop` desde el `main` actualizado para integrar esta feature; en la inspección más reciente aún no existía `origin/develop`.
- Base inicial: scaffold NestJS 11, configuración TypeORM/PostgreSQL, seis entidades de dominio más Usuario y migración inicial, seed, registro/login JWT, guards de rol, algoritmo FEFO puro, CRUD/listado de medicamentos, filtros, Swagger, validación global, CI y colección HTTP inicial.
- Última verificación local: lint, build, 8 pruebas unitarias y 4 e2e pasan. Instalación congelada funciona con `pnpm install --frozen-lockfile --ignore-scripts`; el script opcional de `@scarf/scarf` queda explícitamente deshabilitado en `pnpm-workspace.yaml`.
- No se pudo probar la migración/seed contra PostgreSQL: el servidor local responde, pero no existe rol PostgreSQL `nahuel` y la elevación a `postgres` solicita contraseña.
- La implementación no está terminada: faltan rutas de lotes, obras sociales y ventas; transacción de ventas integrada; tests por RF; verificación DB desde cero y configuración de protección de merge. No declarar entrega completa hasta cerrar esas tareas.
- Commits de la feature hasta la fecha: SDD `5017e59`, scaffolding `b108570`, modelo/migración `e3342c2`, auth `676de0a`, FEFO `4913cca`, CRUD medicamentos `350703c`, CI `7c9030d`, documentación/requests `4e59431`.

## Tarea siguiente: endpoint de lotes

- Se actualizó `develop` con `git pull --ff-only origin develop` y se creó `feature/farmacia-lotes` desde ese estado.
- Implementación: DTOs, repository, service, controller y módulo NestJS para `POST /api/lotes` y `GET /api/lotes`; escritura requiere ADMIN, lectura es pública. El DTO de salida excluye `costo`; se valida medicamento existente/código único; listado ordena por vencimiento y filtra `vencidos` respecto a la fecha UTC del servidor.
- Verificación completa de la tarea: lint y build pasan; 13 pruebas unitarias (5 suites) y 6 e2e (4 suites) pasan. PostgreSQL real sigue sin validación por la limitación local de credenciales registrada arriba.
