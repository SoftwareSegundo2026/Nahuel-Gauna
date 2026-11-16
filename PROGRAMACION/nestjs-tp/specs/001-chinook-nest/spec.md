# Spec 001 — API REST del catálogo Chinook en NestJS

> Estado: **aprobada por el usuario**  
> TP: TP-1 · Modelo de referencia: `specs/000-ejemplo-chinook/spec.md`  
> Esta spec define el contrato aprobado de TP-1. El usuario aprobó esta fase antes de generar el plan y las tareas.

## Contexto y objetivo

Se necesita una API REST para consultar y administrar el catálogo musical Chinook desde otros programas. La API reemplazará el backend de ejemplo FastAPI por una aplicación NestJS, conservando los datos y las relaciones relevantes de artistas, álbumes, géneros y pistas.

## Usuarios e historias

- **HU-1 — Consulta pública.** Como visitante, quiero listar y consultar por identificador artistas, álbumes, géneros y pistas para explorar el catálogo sin una cuenta.
- **HU-2 — Administración del catálogo.** Como operador autorizado, quiero crear, modificar y eliminar artistas, álbumes, géneros y pistas para mantener el catálogo actualizado.
- **HU-3 — Relaciones útiles.** Como visitante, quiero recibir el nombre del artista de cada álbum y los nombres relacionados de cada pista para entender el catálogo sin pedir cada relación por separado.
- **HU-4 — Errores accionables.** Como consumidor de la API, quiero recibir códigos HTTP y mensajes de error adecuados para corregir datos inválidos y distinguir recursos inexistentes de conflictos de integridad.

## Contrato de la API

- Los recursos se exponen bajo `/artists`, `/albums`, `/genres` y `/tracks`.
- Cada recurso permite `GET /<resource>`, `GET /<resource>/:id`, `POST /<resource>`, `PATCH /<resource>/:id` y `DELETE /<resource>/:id`.
- Los identificadores y las relaciones usan enteros positivos. Los identificadores se generan al crear; no se aceptan como campos de creación.
- Las propiedades JSON usan `camelCase`. Las fechas u otros tipos no requeridos por el catálogo no se exponen.
- Los listados devuelven un arreglo JSON. Los recursos individuales devuelven un objeto JSON. Las respuestas de borrado no incluyen cuerpo.
- Las escrituras reciben `Authorization: Bearer <API_WRITE_KEY>`. La clave se configura fuera del código y del repositorio. Las lecturas son públicas. Este mecanismo es temporal para TP-1, no usa cuentas, JWT ni roles, y será reemplazado por la autenticación del TP-2.

### Campos del catálogo

| Recurso | Campos de escritura | Campos de respuesta |
|---|---|---|
| Artist | `name` (texto, nullable según el origen) | `id`, `name` |
| Album | `title` (texto requerido), `artistId` (entero requerido) | `id`, `title`, `artistId`, `artistName` |
| Genre | `name` (texto, nullable según el origen) | `id`, `name` |
| Track | `name` (texto requerido), `albumId` (entero o null), `mediaTypeId` (entero requerido), `genreId` (entero o null), `composer` (texto o null), `milliseconds` (entero requerido), `bytes` (entero o null), `unitPrice` (número requerido) | `id`, los campos de escritura y `albumTitle`, `genreName`, `mediaTypeName` |

`MediaType` se consulta para enriquecer las respuestas de pistas; no tiene CRUD en TP-1. Las relaciones opcionales de una pista se representan como `null` en los campos de relación cuando el registro no tiene esa relación. Si la relación existe, se devuelve el nombre correspondiente.

Los campos nullable y sus límites se validan de acuerdo con el esquema Chinook de origen; las reglas de validación concretas se documentarán en los DTOs y en OpenAPI. Una actualización parcial modifica únicamente los campos presentes en el cuerpo.

## Requisitos funcionales (EARS)

- **RF-1 — Listar recursos:** CUANDO un consumidor solicita el listado de cualquiera de los cuatro recursos, EL SISTEMA devuelve los registros en JSON, ordenados por identificador ascendente y paginados mediante `skip` y `limit`.
- **RF-2 — Paginación:** CUANDO el listado recibe `skip` ausente, EL SISTEMA usa `0`; CUANDO recibe `limit` ausente, EL SISTEMA usa `100`; EL SISTEMA rechaza con 400 valores no enteros, negativos, `limit` menor que 1 o `limit` mayor que `100`.
- **RF-3 — Obtener por ID:** CUANDO se solicita un identificador válido existente de cualquiera de los cuatro recursos, EL SISTEMA devuelve el recurso JSON; SI el identificador está mal formado o no es positivo, ENTONCES responde 400; SI no existe, ENTONCES responde 404.
- **RF-4 — Crear artista:** CUANDO una escritura autenticada envía un artista válido, EL SISTEMA lo persiste y responde 201 con el artista creado.
- **RF-5 — Crear álbum:** CUANDO una escritura autenticada envía un álbum válido con un `artistId` existente, EL SISTEMA lo persiste y responde 201 con el álbum y `artistName`; SI el artista no existe, ENTONCES responde 400 y no persiste el álbum.
- **RF-6 — Crear género:** CUANDO una escritura autenticada envía un género válido, EL SISTEMA lo persiste y responde 201 con el género creado.
- **RF-7 — Crear pista:** CUANDO una escritura autenticada envía una pista válida con `mediaTypeId` existente y con las relaciones opcionales indicadas existentes, EL SISTEMA la persiste y responde 201 con `albumTitle`, `genreName` y `mediaTypeName`; SI una relación indicada no existe, ENTONCES responde 400 y no persiste la pista.
- **RF-8 — Validar cuerpos:** SI el cuerpo de una creación o actualización incumple los tipos, requerimientos o límites de campo definidos, ENTONCES EL SISTEMA responde 400 y no persiste cambios.
- **RF-9 — Actualizar parcialmente:** CUANDO una escritura autenticada envía `PATCH /<resource>/:id` para un recurso existente con un cuerpo válido, EL SISTEMA actualiza solo los campos enviados y responde 200 con el recurso actualizado; SI el recurso no existe, ENTONCES responde 404; SI una relación indicada no existe, ENTONCES responde 400 sin modificar el recurso.
- **RF-10 — Eliminar:** CUANDO una escritura autenticada elimina un recurso existente sin referencias que impidan su eliminación, EL SISTEMA lo elimina y responde 204 sin cuerpo; SI no existe, ENTONCES responde 404.
- **RF-11 — Integridad referencial:** SI una eliminación está impedida por recursos relacionados, ENTONCES EL SISTEMA responde 409 y conserva intactos tanto el recurso como sus dependientes. Esto incluye, como mínimo, un artista con álbumes; también aplica cuando la base de datos impide eliminar un álbum, género o pista por referencias existentes.
- **RF-12 — Autorización temporal de escrituras:** MIENTRAS una solicitud POST, PATCH o DELETE no incluya la clave válida configurada para escrituras, EL SISTEMA responde 401 y no realiza cambios. Las solicitudes GET no requieren clave.
- **RF-13 — Catálogo vacío:** CUANDO un listado no tiene registros, EL SISTEMA responde 200 con un arreglo vacío.

## Requisitos no funcionales

- **RNF-1 — Persistencia:** los cambios aceptados persisten en una base SQLite basada en la base Chinook proporcionada; los datos iniciales de catálogo se conservan.
- **RNF-2 — Capas:** la API separa la traducción HTTP, la lógica de negocio y el acceso a datos; los controladores no contienen SQL ni reglas de negocio, y la entrada/salida se valida y tipa mediante DTOs.
- **RNF-3 — Validación:** los cuerpos y parámetros inválidos se rechazan antes de modificar la persistencia.
- **RNF-4 — Documentación:** la API ofrece documentación interactiva generada que describe rutas, parámetros, cuerpos, respuestas y autorización conforme al contrato implementado.
- **RNF-5 — Seguridad de clave:** la clave de escritura se obtiene de configuración externa, no se incluye en el repositorio ni se devuelve en respuestas o logs.
- **RNF-6 — Listados acotados:** cada listado respeta la paginación y el máximo de `limit` de 100; no carga todo el catálogo cuando no se solicita explícitamente.
- **RNF-7 — Compatibilidad:** se mantiene TypeScript estricto, sin `any` ni `@ts-ignore`, y los imports locales ESM incluyen la extensión `.js`.

## Códigos HTTP

- `200`: lectura o actualización correcta.
- `201`: creación correcta.
- `204`: eliminación correcta, sin cuerpo.
- `400`: parámetro/cuerpo inválido o referencia de entrada inexistente.
- `401`: falta o no coincide la clave temporal de escritura.
- `404`: recurso solicitado inexistente.
- `409`: la integridad referencial impide eliminar el recurso.

Los errores se devuelven en JSON. No se fija un formato de envoltorio adicional para respuestas exitosas.

## Casos límite que deben probarse

- Identificador no numérico, cero, negativo e inexistente.
- Listado vacío; `skip` y `limit` válidos, omitidos, negativos, no numéricos y sobre el máximo.
- Cuerpo vacío, campos requeridos ausentes, tipos incorrectos y campos desconocidos.
- Relaciones requeridas u opcionales inexistentes y nulas según corresponda.
- PATCH vacío, PATCH parcial y PATCH sobre recurso inexistente.
- Escritura sin clave, con clave incorrecta y con clave correcta; lectura sin clave.
- Eliminación exitosa y eliminación bloqueada por referencias, comprobando que no haya cambios parciales.
- Relaciones enriquecidas de álbum y pista, incluyendo relaciones opcionales nulas.

No se impone unicidad por nombre a artistas o géneros; se aceptan nombres repetidos porque el esquema de origen no los declara únicos. Los conflictos HTTP 409 de esta spec corresponden a restricciones de integridad al eliminar.

## Fuera de alcance

- Usuarios, contraseñas, JWT, roles y permisos; TP-1 solo usa la clave temporal para escrituras.
- CRUD del recurso `MediaType`; se usa únicamente como relación de pista.
- Filtros de búsqueda, incluyendo filtro por género, búsqueda full-text, ordenamiento configurable y metadatos de búsqueda; se consideran en TP-3.
- Frontend, datos de facturación y CRUD de tablas Chinook fuera de artistas, álbumes, géneros y pistas.

## Criterios de aceptación

- Cada RF está cubierto por al menos un test automatizado unitario o e2e; cada endpoint de catálogo tiene cobertura e2e de su comportamiento principal y de errores aplicables.
- La documentación generada coincide con las rutas y contratos disponibles.
- `pnpm lint`, `pnpm build`, `pnpm test` y `pnpm test:e2e` finalizan correctamente.
- No quedan dudas abiertas en esta spec al momento de aprobarla.
