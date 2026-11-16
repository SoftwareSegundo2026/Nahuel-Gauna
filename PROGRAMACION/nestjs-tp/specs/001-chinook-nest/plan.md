# Plan 001 — API REST del catálogo Chinook en NestJS

> Estado: **aprobado por el usuario**  
> Spec: `specs/001-chinook-nest/spec.md`  
> Este documento define CÓMO implementar la spec aprobada. El usuario aprobó el plan antes de generar las tareas.

## Enfoque

Completar el starter `PROGRAMACION/nestjs-music` mediante cortes verticales pequeños. Los controladores traducen HTTP; los servicios aplican reglas y coordinan relaciones; los repositorios encapsulan el acceso SQLite. La persistencia se inyecta para permitir pruebas deterministas. La base Chinook original se trata como semilla de solo lectura y la aplicación usa una copia de trabajo persistente configurable, para que las pruebas y escrituras del servicio no alteren el archivo fuente.

## Arquitectura propuesta

```text
src/
├── main.ts                         # ValidationPipe y Swagger
├── app.module.ts                   # módulos compartidos y de recursos
├── common/
│   ├── database/                   # conexión SQLite inyectable y ciclo de vida
│   ├── auth/                       # guard de clave temporal para escrituras
│   ├── dto/                        # query params y paginación compartida
│   └── errors/                     # traducción de errores de integridad
├── artists/                        # controller → service → repository → dto/entity
├── albums/                         # controller → service → repository → dto/entity
├── genres/                         # controller → service → repository → dto/entity
└── tracks/                         # controller → service → repository → dto/entity
```

La estructura exacta puede adaptarse al starter sin cambiar el contrato aprobado. Imports locales ESM siempre con `.js`. No se crean módulos CRUD para `MediaType`.

## Persistencia y configuración

- Usar SQLite con el esquema y datos iniciales de `PROGRAMACION/fastAPI-example/instance/Chinook.db`.
- Mantener la base original intacta. Al iniciar, crear una copia persistente dentro del directorio runtime de `nestjs-music` si aún no existe; permitir configurar la ruta de trabajo por entorno. Ignorar el archivo runtime y sus archivos journal en Git.
- Abrir una única conexión gestionada por un provider de Nest y cerrarla en el ciclo de vida del módulo. En tests, inyectar una base aislada temporal/en memoria inicializada con esquema equivalente.
- Usar un adaptador SQLite establecido en lugar del módulo experimental `node:sqlite` disponible en el Node local. **Dependencias recomendadas a aprobar en este plan:** `better-sqlite3` y tipos de desarrollo correspondientes; `class-validator` + `class-transformer` para DTOs y validación; `@nestjs/swagger` + `swagger-ui-express` para la documentación generada. El proyecto actual no declara ninguna de ellas; no instalar hasta aprobar el plan.
- Todas las consultas, incluidas las relaciones enriquecidas y la paginación, se ejecutan a través de repositories. Listados aplican orden por ID, `LIMIT` y `OFFSET` parametrizados.

## Responsabilidad por capa

- **Controller:** rutas, parseo de parámetros/query, códigos de estado, DTOs y delegación; sin SQL ni decisiones de integridad.
- **Service:** existencia de recursos, validación de referencias entre recursos, PATCH parcial y reglas de borrado con conflicto.
- **Repository:** consultas SQLite parametrizadas y mapeo entre filas DB y respuestas públicas; no exponer columnas internas.
- **DTO:** validación de cuerpos y queries con `class-validator`; DTOs de salida tipados y decorados para OpenAPI.
- **Auth guard:** validar la clave temporal solo para POST/PATCH/DELETE; obtener el secreto mediante `ConfigService`; no registrar su valor. Mantener la interfaz reemplazable para TP-2.

## Mapeo de requisitos a componentes y pruebas

| Requisitos | Diseño / archivos principales | Verificación |
|---|---|---|
| RF-1…RF-3, RF-13 (listados, páginas, get, vacío) | DTO de paginación compartido; repositories y controller de cada recurso | Unit de query/repository; e2e por recurso con límites, orden y 404/400 |
| RF-4, RF-6 (crear artista/género) | DTO, service y repository de artistas/géneros | Unit de validación y e2e create/read |
| RF-5 (álbum y artista) | Album service/repository con relación | Unit de referencia y e2e verificando `artistName` |
| RF-7 (pista y relaciones) | Track service/repository y DTO de salida | Unit de referencias opcionales/requeridas; e2e verificando nombres de álbum, género y medio |
| RF-8…RF-9 (validación y PATCH) | `ValidationPipe`, DTOs create/update y services | Unit de DTOs; e2e de inválidos, parcialidad y persistencia sin cambios tras error |
| RF-10…RF-11 (borrar e integridad) | Services y repositories de cada recurso; conversión FK→409 | Unit y e2e para 204 y 409; relectura posterior confirma que se preservó el recurso |
| RF-12 (401 temporal) | Guard compartido y configuración | e2e lecturas públicas, escrituras ausente/incorrecta/correcta |
| RNF-1 (SQLite) | provider de base, inicialización desde semilla y configuración | test de arranque, integridad de datos base y persistencia entre conexiones |
| RNF-2…RNF-7 (capas, docs, seguridad, listado acotado, TS/ESM) | módulos, bootstrap, configuración y OpenAPI | gates completos, revisión estática y aserciones e2e de documentación |

## Secuencia de implementación (borrador)

Las tareas concretas y criterios “Hecho cuando” se desglosan en `tasks.md`, después de aprobar este plan. Orden propuesto:

1. Fundamento de pruebas y persistencia SQLite, incluyendo copia de semilla y ciclo de vida.
2. Validación compartida, DTO de paginación, guard temporal y documentación OpenAPI.
3. CRUD de artistas.
4. CRUD de géneros.
5. CRUD de álbumes y relación con artista.
6. CRUD de pistas y enriquecimiento con álbum, género y tipo de medio.
7. Casos integrados de integridad referencial, errores y suite de endpoints; cierre de documentación.

Cada tarea debe durar aproximadamente 20–30 minutos, empezar por pruebas y cerrar con `pnpm lint`, `pnpm build`, `pnpm test`; si modifica endpoints, también `pnpm test:e2e`. Se hace un commit local por tarea solo después de verde y checklist actualizado. No se hará push sin autorización del usuario.

## Estrategia de pruebas

- Unitarias de services y repositories con conexiones SQLite aisladas y datos mínimos explícitos; incluir pruebas de queries y relaciones.
- Pruebas de DTO/query para límites inclusivos, tipos inválidos y campos desconocidos.
- E2E contra la aplicación Nest completa con una base aislada: ciclo CRUD de los cuatro recursos, códigos de estado, cabecera de autorización, estado sin mutaciones en error e integridad referencial.
- Verificar respuestas enriquecidas por valores concretos, no solo por éxito HTTP.
- Verificar `/docs` y el documento OpenAPI generado.
- Ejecutar al cierre de cada tarea los gates definidos por `AGENTS.md`; al cierre TP-1, los cuatro comandos completos.

## Riesgos y mitigaciones

- **Semilla modificada accidentalmente:** usar una copia runtime y comprobar en tests que el archivo fuente no se cambia.
- **Restricciones de FK del Chinook:** habilitar foreign keys en SQLite en cada conexión; convertir restricciones de borrado en 409 y no convertir fallos de entrada en errores 500.
- **Clave temporal ausente:** documentar variable de entorno y comportamiento de arranque; pruebas usan valor local de test, nunca una clave real versionada.
- **Driver nativo / instalación:** confirmar compatibilidad de `better-sqlite3` con Node y plataforma antes de aprobar; si no está disponible, presentar alternativa antes de instalar.
- **Entorno Git actual:** el workspace está en `main`, no hay rama `develop` local/remota visible, y los directorios de `PROGRAMACION` aparecen sin seguimiento desde la raíz. Antes de commits por tarea se debe aclarar cómo versionar el starter sin incluir accidentalmente carpetas ajenas. No crear commits ni hacer push hasta resolverlo y contar con aprobación.
- **Gates:** en el entorno inspeccionado Node es `v22.22.2`, pero `pnpm` no está disponible como comando. Antes de la primera tarea, verificar si Corepack puede habilitar el pnpm fijado por el proyecto; no cambiar lockfile/instalar paquetes globales sin necesidad.

## Fuera de alcance

Se conserva lo definido en la spec: no implementar auth de usuarios/JWT/roles, CRUD de MediaType, filtro por género ni funcionalidades de los TPs siguientes.
