<div align="center">

**ISFDyT N° 27 — Bolívar**
Tecnicatura Superior en Desarrollo de Software · Diseño Web · Ciclo lectivo 2026

</div>

---

# Examen Final — Diseño Web

**Turno diciembre 2026**

| Alumno            | DNI        | Legajo | Correo              |
| ----------------- | ---------- | ------ | ------------------- |
| **Gauna, Nahuel** | 40.139.460 | 100015 | nahug5432@gmail.com |

**Docente:** Daniel Cazabat · **Entrega en:** `Nahuel-Gauna/DISEÑO-WEB/final-2026/`
**Modalidad:** entrega del proyecto + presentación con demo en escritorio y móvil. **No hay defensa
oral**: de ser necesario, el docente realizará preguntas sobre lo entregado.

## 🎯 Proyecto: CineClub — cartelera y venta de entradas

**API asignada:** [TMDB — The Movie Database](https://developers.themoviedb.org/3) — la misma que trabajaste en el TP de APIs.

### De dónde partís (auditoría de tu repo)

- App con cartelera (`now-playing`), detalle (`movie/[id]`), `upcoming`, series, buscador y comentarios.
- Sugerencias de búsqueda propias (`api/search-suggestions`).
- TP de estadística y NestJS.

**Lo que falta y el final viene a cubrir:**

- No hay flujo de compra ni estado transaccional.
- No hay sesión de usuario ni historial.
- No hay pruebas sobre las reglas del negocio.

### Lo que exige el final (además de lo anterior)

- **Flujo de compra completo**: elegir función → mapa de butacas → resumen → confirmar.
- **Bloqueo temporal de butacas** (10 minutos) con liberación automática al expirar.
- **Recuperación tras recargar**: la función se conserva en el cliente, y el hold, sus butacas y su vencimiento se vuelven a consultar al servidor.
- **Garantía de no sobreventa**: dos compras simultáneas no pueden tomar el mismo asiento (verificado con un test).
- **Mis entradas** con código de compra y **QR generado en canvas**, más cancelación con reglas.
- **Sesión con roles**: `alumno` compra y ve sus entradas; `admin` ve la ocupación por función.
- **Persistencia** en JSON con capa repository y escritura atómica (o SQLite si preferís), sin condiciones de carrera.
- **Tests** del motor de asientos, expiración y cancelación (mínimo 12) + CI.

### Reglas de negocio (se evalúan en los casos borde)

- Máximo 6 butacas por compra.
- Una función pasada no se puede comprar; una butaca ocupada no se puede seleccionar.
- Al expirar la reserva, las butacas vuelven a estar libres y la compra queda anulada.
- Cancelar una compra libera las butacas solo si faltan más de 2 horas para la función.

> Tu TP ya usa varios endpoints: acá lo nuevo es el estado transaccional y las reglas, no el consumo de la API.

## 🎨 Mockups

| Vista                | Archivo                                      |
| -------------------- | -------------------------------------------- |
| Escritorio (1440 px) | [`mockups/desktop.png`](mockups/desktop.png) |
| Móvil (390 px)       | [`mockups/mobile.png`](mockups/mobile.png)   |

El mockup define **grilla, jerarquía, tipografía, color y componentes**. Se entrega el mismo producto
en las dos vistas, adaptado —no recortado—. Si un contenido del mockup no existe en la API, se
reemplaza por el equivalente real manteniendo la estructura.

## 🚀 Nivel final: qué cambia respecto de los TPs

El final **no repite el TP**: exige llevar el mismo producto a un nivel de entrega superior. Se
evalúan tres ejes con el mismo peso que el producto:

1. **Producto que resuelve**: las reglas de negocio se cumplen, incluso en los casos borde.
2. **Ingeniería**: arquitectura por capas, tipado estricto, validación en servidor, **tests** y CI.
3. **Diseño**: fidelidad al mockup en escritorio y móvil, con estados de carga, vacío y error.

**Mínimos excluyentes** (si falta uno, no se corrige):

- Los **tres flujos principales** del alcance funcionando de punta a punta.
- **Como mínimo 12 tests** automáticos que corran en CI, con al menos un caso de regla de negocio.
- `README.md` con decisiones, rutas y endpoints.
- Build de producción sin errores (`pnpm build`).

## ⚙️ Requisitos técnicos (nivel final)

- **Next.js 15/16 (App Router) + TypeScript estricto + Tailwind**: `strict: true`, sin `any` sueltos.
- **Arquitectura por capas**: `app/` (rutas y UI) → `lib/services/*` (acceso a datos) → `lib/validation/*`
  (esquemas Zod) → `components/`. Nada de `fetch` disperso en componentes clientes.
- **Validación en servidor** de todo lo que se envía: formularios, query params y respuestas de la API externa.
- **Sesión con roles** cuando el alcance lo pide: cookie `httpOnly` firmada, `middleware.ts` protegiendo
  las rutas privadas y verificación del rol **en el servidor**.
- **Estado global** con Zustand + `persist` y **actualizaciones optimistas** con rollback ante error.
- **La URL es estado**: filtros, búsqueda y paginación en `searchParams`, compartibles y recargables; al cambiar un criterio se conserva el resto y se reinicia la página.
- **Estados de UI**: skeleton, vacío, error y éxito diseñados; nunca un texto plano ni un `alert`.
- **Accesibilidad AA**: foco visible, contraste, `label` asociado, `aria-describedby` en errores,
  navegación completa por teclado.
- **Responsive real** de 320 px a 1440 px, sin scroll horizontal.
- **Calidad**: ESLint sin advertencias, Prettier, nombres claros, sin `console.log` de depuración.
- **Tests**: unitarios de lógica + 1 o 2 E2E del flujo principal; `pnpm test` en verde en GitHub Actions.
- **Deploy** en Vercel/Netlify o local documentado, con `.env.example` y sin secretos en el repo.

## 📦 Estructura de entrega

```
final-2026/
├── README.md            ← esta consigna + tus decisiones
├── mockups/
│   ├── desktop.png      ← 1440 px (referencia de diseño)
│   └── mobile.png       ← 390 px  (referencia de diseño)
└── (tu proyecto acá adentro o enlazado desde el README)
```

## ✅ Entregables

1. Proyecto funcionando en `final-2026/`, con `pnpm install && pnpm dev` documentado.
2. `README.md` con: alcance, decisiones de arquitectura, rutas, endpoints usados y cómo correr los tests.
3. Capturas reales de la app en 1440 px y 390 px (además de los mockups).
4. Deploy público (o video de 2 minutos si el deploy no es posible).
5. Tests en verde en CI (link al run de GitHub Actions).

## 🧮 Rúbrica (100 puntos)

| Criterio                  | Qué se mira                                                  |  Puntos |
| ------------------------- | ------------------------------------------------------------ | ------: |
| **Reglas de negocio**     | casos borde y consistencia de los datos                      |      25 |
| **Arquitectura y tests**  | capas, Zod en servidor, 12+ tests, CI verde                  |      20 |
| **Estado y persistencia** | Zustand + `persist`, optimista con rollback, URL como estado |      15 |
| **Fidelidad al mockup**   | escritorio y móvil, jerarquía, tipografía, color             |      15 |
| **Accesibilidad**         | teclado, foco, contraste, formularios                        |      10 |
| **Entrega**               | README, deploy, `.env.example`, capturas 1440/390            |      10 |
| **Presentación**          | recorrido de la demo y respuestas                            |       5 |
| **Total**                 |                                                              | **100** |

## 🗓️ Cronograma sugerido

| Semana | Foco                                                       | Hecho cuando                                      |
| ------ | ---------------------------------------------------------- | ------------------------------------------------- |
| 1      | Arquitectura, capa de datos y listado con URL como estado  | build verde y listado paginado funcionando        |
| 2      | Flujo principal y estado global (persistencia + optimista) | el flujo completo se puede hacer de punta a punta |
| 3      | Reglas de negocio, accesibilidad, tests, deploy y README   | CI en verde y deploy público                      |

## 📌 Reglas de la entrega

- El trabajo del final va en **este repositorio**, dentro de `final-2026/`, y debe poder correrse solo.
- **No se reutiliza el TP tal cual**: se puede partir del código existente, pero las capas nuevas
  (servicios, validación, sesión, estado, tests) son obligatorias y se evalúan.
- No se aceptan imágenes de relleno ni datos hardcodeados: todo lo que viene de la API se consume en runtime.
- Los cambios de contenido no pueden romper la jerarquía ni la grilla del mockup.

---

## Implementación CineClub

La aplicación de este directorio es un proyecto independiente del TP de APIs. Usa Next.js App Router, TypeScript estricto, Tailwind CSS, Zod, Zustand y libSQL, una base alojada compatible con SQLite. La integración con TMDB ocurre en servicios de servidor y valida cada respuesta externa antes de renderizarla.

### Decisiones y alcance

- **Diseño responsive:** la portada adapta la jerarquía de los mockups de escritorio y móvil con una película destacada, filtros y catálogo, una fila de próximos estrenos y navegación inferior en pantallas pequeñas. Se reutilizan datos TMDB y destinos existentes; no se agregan acciones de negocio que el producto no soporte.
- **Catálogo:** películas, géneros, fechas, calificaciones y pósteres se consultan en runtime desde TMDB. No se incluyen películas de relleno.
- **Funciones:** TMDB no provee horarios ni butacas. En esta versión inicial, al consultar una película se generan funciones para hoy (18:30, 20:30 y 22:30) en la zona explícita `America/Argentina/Buenos_Aires`; las que ya comenzaron pasan al día siguiente. Se asocian al ID real de película de TMDB. La siguiente mejora es administrar estas funciones desde configuración, en lugar de generar horarios predeterminados.
- **Persistencia y concurrencia:** libSQL conserva el esquema y la semántica SQLite-compatible; las transacciones de escritura `write` serializan la creación/edición de bloqueos en Turso. Un bloqueo dura diez minutos; operaciones de disponibilidad, compra y administración limpian los bloqueos vencidos. La aplicación no crea tablas ni administra usuarios al importar módulos o durante un cold start.
- **Sesión:** registro público crea solo usuarios `alumno`. El admin inicial se provisiona mediante el comando explícito `pnpm db:setup`, usando `ADMIN_EMAIL` y `ADMIN_PASSWORD`; nunca se acepta el rol enviado por el navegador. La sesión usa JWT firmado en cookie `httpOnly`, `sameSite=lax` y `secure` en producción. Las rutas privadas usan middleware y verifican identidad/rol de nuevo en el servidor.
- **Estado cliente:** Zustand con persistencia mantiene película y función durante la navegación; selección y bloqueos se validan en el servidor y SQLite es la única fuente de verdad. Los errores de reserva revierten la selección optimista.
- **Pago:** la confirmación simula una compra de demostración; no hay pasarela ni cobro real.
- **Despliegue:** Vercel utiliza una base Turso/libSQL persistente. libSQL es compatible con SQLite, pero no es el motor SQLite oficial. Las pruebas y el desarrollo local usan archivos libSQL locales; Playwright tiene su propio archivo separado y no usa credenciales de Turso.

### Requisitos e inicio

Requiere Node.js 22, pnpm 10, una credencial API de TMDB y una base libSQL. Para desarrollo local, el cliente también admite una base de archivo sin token. Desde esta carpeta:

1. `pnpm install`
2. Copiar `.env.example` a `.env.local` y definir `TMDB_API_TOKEN` (formato `Bearer ...`), `SESSION_SECRET` (mínimo 32 caracteres), `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` (vacío solo para archivo local), `ADMIN_EMAIL` y `ADMIN_PASSWORD` (mínimo 12 caracteres).
3. Para local, usar `TURSO_DATABASE_URL=file:./data/cineclub.sqlite` y dejar `TURSO_AUTH_TOKEN` vacío; `pnpm db:setup` aplica el esquema idempotente y crea el admin solo si las variables opcionales están configuradas.
4. `pnpm dev`

Abrir `http://localhost:3000`. Las variables reales no se suben al repositorio. La cuenta alumno se crea desde “Sumarme al club”; el setup no reemplaza ni modifica una cuenta admin existente.

### Rutas de interfaz

| Ruta                  | Acceso              | Propósito                                                      |
| --------------------- | ------------------- | -------------------------------------------------------------- |
| `/`                   | Público             | Cartelera TMDB, búsqueda, género y paginación en query params. |
| `/buy/[id]`           | Alumno autenticado  | Detalle TMDB, funciones y mapa interactivo de butacas.         |
| `/register`, `/login` | Público             | Crear cuenta alumno e iniciar sesión.                          |
| `/tickets`            | Usuario autenticado | Historial, códigos QR y cancelación elegible.                  |
| `/admin`              | Admin               | Ocupación por función.                                         |
| `/forbidden`          | Público             | Estado de acceso sin permiso.                                  |

### Endpoints propios

| Método y ruta                                    | Propósito                                       |
| ------------------------------------------------ | ----------------------------------------------- |
| `POST /api/auth/register`                        | Registro validado, rol alumno y sesión.         |
| `POST /api/auth/login` / `POST /api/auth/logout` | Inicio y cierre de sesión.                      |
| `GET /api/showtimes?movieId=…`                   | Funciones de una película.                      |
| `GET /api/showtimes?showtimeId=…`                | Disponibilidad actual de butacas.               |
| `POST /api/reservations`                         | Crear/actualizar bloqueo de hasta seis butacas. |
| `POST /api/reservations/release`                 | Liberar un bloqueo temporal propio.             |
| `POST /api/reservations/confirm`                 | Confirmar compra y emitir código.               |
| `POST /api/reservations/cancel`                  | Cancelar si faltan más de dos horas.            |
| `GET /api/tickets`                               | Historial de entradas de la sesión.             |
| `GET /api/admin/occupancy`                       | Datos de ocupación; solo admin.                 |

### Verificación

- `pnpm test`: suite unitaria con archivo libSQL temporal y validación de reglas, incluida contención concurrente de una misma butaca; no requiere secretos de Turso.
- `pnpm test:e2e`: prepara `data/e2e.sqlite` aislado antes de iniciar Next, registra un alumno, reserva y confirma una butaca, y comprueba la entrada y el QR. No hay siembra E2E dentro de solicitudes.
- `pnpm lint`, `pnpm format:check` y `pnpm build`: controles de calidad y compilación.

### Pendientes de entrega

- Los controles locales ya se ejecutaron: 32 tests unitarios, un E2E de compra, lint sin advertencias, formato y build de producción en verde.
- Capturar pantallas reales del producto en 1440 px y 390 px; los mockups de referencia no son capturas de la app.
- Configurar el deploy de Vercel + Turso descrito abajo o adjuntar el video de demo de dos minutos. El deploy todavía no se realizó.
- El workflow está preparado en `.github/workflows/cineclub-ci.yml`; el run de GitHub Actions aparecerá cuando los cambios se publiquen en el repositorio.

### Deploy público: Vercel + Turso/libSQL

La app está preparada para Vercel + Turso, pero **no se afirma que exista un deploy realizado**. libSQL mantiene compatibilidad con el esquema SQLite usado por la aplicación; el driver y las operaciones son asíncronos.

1. En Turso, crear una base de datos en la región apropiada y generar un database token con permisos de lectura/escritura. Guardar la URL `libsql://…` y el token en un gestor seguro; no pegarlos en el repositorio ni en el chat.
2. Configurar localmente `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`, junto con `ADMIN_EMAIL` y `ADMIN_PASSWORD` (12 o más caracteres). Ejecutar `pnpm db:setup`: aplica `scripts/schema.sql` de forma idempotente y crea el usuario admin solo si no existe. El comando indica si el destino es local/remoto, no muestra tokens ni contraseñas y no cambia la clave de un admin existente.
3. En Vercel, importar el repositorio y elegir `final-2026` como **Root Directory**. En los entornos Preview y Production, configurar `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `TMDB_API_TOKEN`, `SESSION_SECRET` (32 o más caracteres), `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Los valores deben ingresarse directamente en los paneles de Turso/Vercel.
4. Después de guardar variables, iniciar un redeploy de cada entorno. Probar registro/login, persistencia, reserva concurrente, confirmación, QR, cancelación y acceso admin en Preview antes de promover a Production. No ejecutar el setup apuntando a una base de producción sin verificar previamente el destino configurado.

Para validar localmente sin credenciales de Turso, usar `TURSO_DATABASE_URL=file:./data/cineclub.sqlite` con `TURSO_AUTH_TOKEN` vacío, luego `pnpm db:setup`, `pnpm test` y `pnpm test:e2e`. `pnpm test:e2e` siempre sobrescribe su configuración hacia el archivo dedicado `data/e2e.sqlite`; no debe conectarse a una base remota.
