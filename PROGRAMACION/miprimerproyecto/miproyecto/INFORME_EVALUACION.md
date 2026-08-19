# Informe de evaluación — Nahuel Gauna

**Fecha:** 19/08/2026
**Proyecto:** `repos/Nahuel-Gauna/PROGRAMACION/miprimerproyecto/miproyecto/`
**Consigna:** Crear una app «tareas» con nombre, descripción y fecha; cargar 3 tareas desde el admin y mostrarlas en la portada.

## Nota final: 9 / 10

## Criterios evaluados

| Criterio | Estado | Detalle |
|---|---|---|
| App «tareas» creada y registrada en `INSTALLED_APPS` | ✅ | App `tareas` (junto a una app `blog`) |
| Modelo con nombre, descripción, fecha | ✅ | `Tarea` con `name`, `description`, `date` (nombres en inglés, equivalentes) |
| Registrado en el admin | ✅ | `@admin.register(Tarea)` con `list_display`, filtros y búsqueda |
| Tareas visibles en la portada (raíz `/`) | ✅ | La portada (`blog.lista`) también carga `Tarea` y la muestra en `blog/lista.html` |
| Template muestra los 3 campos | ✅ | Sección "Tareas" muestra nombre, descripción y fecha |
| 3 tareas cargadas (verificado en DB) | ⚠️ | `db.sqlite3` no incluido (está en `.gitignore`). No verificable. |

## Tests de corroboración

- Archivo: `tareas/test_tarea_consigna.py`
- Resultado: **4/4 OK**.

## Observaciones

- La funcionalidad está correcta, pero las tareas se muestran a través de la vista de la app `blog` (no hay una vista propia en la app `tareas`; su `views.py` está vacío). Es una solución poco convencional pero cumple el objetivo.
- El archivo `blog/tests.py` propio del alumno tiene un error de sintaxis (indentación rota); los tests de evaluación se corrieron por separado para evitarlo.
- `db.sqlite3` está ignorado por `.gitignore`, por lo que no se puede verificar la carga de las 3 tareas.

## Recomendaciones

- Crear una vista propia en la app `tareas` y enrutarla desde `tareas/urls.py` en lugar de hacerlo desde `blog`.
- Corregir el `blog/tests.py` (error de indentación).
