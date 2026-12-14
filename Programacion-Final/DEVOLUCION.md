# Devolución — Trabajo Final de Programación (NestJS)

**Alumno:** Nahuel Gauna  
**Dominio:** Farmacia  
**Repositorio:** `SoftwareSegundo2026/Nahuel-Gauna`  
**Fecha:** 14/12/2026  
**Estado:** Aprobado — entrega tardía aceptada por la cátedra

## Nota final

# 9,8 / 10

**Base:** 98/100 · **Bonus:** 0 · **Total:** 98/110

> Entrega marcada el 14/12 a las 13:59:56 (cierre 13:00). La cátedra aceptó la entrega tardía y se calificó con el mismo criterio. El trabajo está en la rama `develop`; `main` solo contiene la consigna.

## Desglose de la rúbrica

| Ítem | Puntaje | Observación |
|---|---:|---|
| 1. Spec, plan y tareas (15) | 14/15 | 7 US, 6 RF, decisiones de contrato, NFR, matriz RF → tests, 25 tareas y `MEMORY.md` de 101 líneas. **−1:** plan breve (55 líneas); los RF están agrupados en 6 bloques, sin EARS; las tareas no tienen “Hecho cuando”. |
| 2. Modelo, CRUD y arquitectura (25) | 24/25 | 7 entidades, N-N `Medicamento–PrincipioActivo`, 2 migraciones, seed idempotente, CRUD, 4 repositories de dominio, TS estricto. **−1:** `auth` inyecta `Repository<Usuario>` directo, sin repository propio. |
| 3. Auth, roles y seguridad (15) | 15/15 | Registro `CLIENTE`, login, JWT, bcryptjs, roles, guards. |
| 4. Búsqueda, paginación y reglas (10) | 10/10 | Búsqueda, filtros, orden, paginación; FEFO, receta, descuento por obra social y vencimientos. |
| 5. Transaccionalidad (10) | 10/10 | Venta FEFO atómica con lock pesimista, reparto entre lotes, snapshots y rollback; concurrencia. |
| 6. Tests y gates (15) | 15/15 | 29 unitarios, 10 e2e y suite PostgreSQL real `test:postgres` (14/14, corrida local); `lint`, `build`, `test` y `test:e2e` en verde. |
| 7. CI (10) | 10/10 | `Farmacia API CI` con `quality` y `postgres-integration`; último run en `develop` en verde. |
| Bonus Docker + CD + observabilidad (+10) | 0 | No implementado. |

## Fortalezas

- Venta FEFO transaccional muy bien resuelta: reparte entre lotes, bloquea stock y revierte todo si falla.
- Suite PostgreSQL real con rollback, concurrencia y restricciones de base.
- CI completo con dos jobs (`quality` y `postgres-integration`).
- Spec con decisiones de contrato y trazabilidad RF → tests.

## Observaciones y oportunidades de mejora

- **Entrega:** el trabajo está en `develop`, no en `main`. Conviene mergear a `main` para que el proyecto quede en la rama por defecto. La entrega tardía fue aceptada.
- **SDD:** reforzar EARS en los RF, agregar “Hecho cuando” en las tareas y separar mejor tareas ↔ commits (25 tareas vs 23 commits). Si se usa el arnés completo, agregar `clarify`/`validate`.
- **Arquitectura:** crear un repository propio para `auth`.
- **Bonus:** sumar Docker/CD/observabilidad.

## Aplicación de SDD

**Nivel: Básico.** Spec/plan/tasks/MEMORY y documentos antes del código; matriz RF → tests y `MEMORY.md` completo. Sin EARS, sin “Hecho cuando”, sin `clarify`/`validate`; 25 tareas vs 23 commits (varias agrupadas en commits temáticos).

## Verificación

- Gates: `pnpm lint`, `pnpm build`, `pnpm test` (29), `pnpm test:e2e` (10): **OK**.
- Extra: `pnpm test:postgres` → 14/14.
- CI: `Farmacia API CI` (2 jobs) en verde.
- Entrega: 14/12 13:59:56, tardía aceptada.
