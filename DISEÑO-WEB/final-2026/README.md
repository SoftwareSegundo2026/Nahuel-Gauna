<div align="center">

**ISFDyT N° 27 — Bolívar**
Tecnicatura Superior en Desarrollo de Software · Diseño Web · Ciclo lectivo 2026

</div>

---

# Examen Final — Diseño Web

**Turno diciembre 2026**

| Alumno | DNI | Legajo | Correo |
|---|---|---|---|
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

| Vista | Archivo |
|---|---|
| Escritorio (1440 px) | [`mockups/desktop.png`](mockups/desktop.png) |
| Móvil (390 px) | [`mockups/mobile.png`](mockups/mobile.png) |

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
- **La URL es estado**: filtros, búsqueda y paginación en `searchParams`, compartibles y recargables.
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

| Criterio | Qué se mira | Puntos |
|---|---|---:|
| **Reglas de negocio** | casos borde y consistencia de los datos | 25 |
| **Arquitectura y tests** | capas, Zod en servidor, 12+ tests, CI verde | 20 |
| **Estado y persistencia** | Zustand + `persist`, optimista con rollback, URL como estado | 15 |
| **Fidelidad al mockup** | escritorio y móvil, jerarquía, tipografía, color | 15 |
| **Accesibilidad** | teclado, foco, contraste, formularios | 10 |
| **Entrega** | README, deploy, `.env.example`, capturas 1440/390 | 10 |
| **Presentación** | recorrido de la demo y respuestas | 5 |
| **Total** | | **100** |

## 🗓️ Cronograma sugerido

| Semana | Foco | Hecho cuando |
|---|---|---|
| 1 | Arquitectura, capa de datos y listado con URL como estado | build verde y listado paginado funcionando |
| 2 | Flujo principal y estado global (persistencia + optimista) | el flujo completo se puede hacer de punta a punta |
| 3 | Reglas de negocio, accesibilidad, tests, deploy y README | CI en verde y deploy público |

## 📌 Reglas de la entrega

- El trabajo del final va en **este repositorio**, dentro de `final-2026/`, y debe poder correrse solo.
- **No se reutiliza el TP tal cual**: se puede partir del código existente, pero las capas nuevas
  (servicios, validación, sesión, estado, tests) son obligatorias y se evalúan.
- No se aceptan imágenes de relleno ni datos hardcodeados: todo lo que viene de la API se consume en runtime.
- Los cambios de contenido no pueden romper la jerarquía ni la grilla del mockup.
