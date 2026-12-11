# Dominio asignado: Farmacia

**Alumno:** Nahuel Gauna
**Repositorio:** `SoftwareSegundo2026/Nahuel-Gauna`

---

## 1. Entidades

| Entidad | Campos principales |
|---|---|
| `Medicamento` | id, nombre, precio, requiereReceta |
| `PrincipioActivo` | id, nombre |
| `Lote` | id, medicamentoId, codigo, cantidad, fechaVencimiento, costo |
| `Venta` | id, fecha, total, obraSocialId (opcional) |
| `DetalleVenta` | id, ventaId, loteId, cantidad, precioUnitario |
| `ObraSocial` | id, nombre, descuento |

## 2. Relaciones

- **1-N:** `Medicamento` → `Lote`.
- **1-N:** `Venta` → `DetalleVenta`.
- **N-N:** `Medicamento` ↔ `PrincipioActivo` (un medicamento puede tener varios principios activos y uno puede estar en varios medicamentos).

## 3. Operación transaccional

**Registrar una venta** en una sola transacción:

1. Validar que cada lote tenga stock suficiente.
2. Validar que el lote no esté vencido.
3. Descontar la cantidad de cada lote.
4. Calcular el total con el descuento de la obra social (si hay).
5. Crear la venta y sus detalles.

Si un ítem falla, se revierte toda la venta.

**Regla FEFO:** al vender, elegir primero el lote con vencimiento más próximo.

## 4. Reglas de negocio

1. No se venden lotes vencidos.
2. No se vende más cantidad que el stock del lote.
3. El descuento de la obra social se aplica sobre el subtotal.

## 5. Casos límite obligatorios

| Caso | Respuesta esperada |
|---|---|
| Venta sin stock suficiente | `409 Conflict` y rollback total |
| Venta con lote vencido | `409 Conflict` |
| Medicamento que requiere receta sin receta presentada | `400 Bad Request` o `409` (documentar) |
| Venta con más de un ítem y uno falla | No se descuenta ningún lote |
| Medicamento o lote inexistente | `404 Not Found` |
| `id` no numérico | `400 Bad Request` |

## 6. Endpoints mínimos

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/medicamentos?buscar=&page=&limit=` | Listado con búsqueda y paginación |
| `POST` | `/api/medicamentos` | Alta (con principios activos) |
| `GET` | `/api/medicamentos/:id` | Detalle con lotes |
| `PUT` | `/api/medicamentos/:id` | Edición |
| `DELETE` | `/api/medicamentos/:id` | Baja |
| `POST` | `/api/lotes` | Alta de lote |
| `GET` | `/api/lotes?medicamentoId=&vencidos=false` | Lotes por medicamento |
| `POST` | `/api/ventas` | Registrar venta (transaccional) |
| `GET` | `/api/ventas/:id` | Detalle de venta |
| `GET` | `/api/obras-sociales` | Listado de obras sociales |

## 7. Seed mínimo

- 4 medicamentos con 1 o 2 principios activos.
- 2 lotes por medicamento, uno próximo a vencer.
- 2 obras sociales con descuentos distintos.
- 1 venta de ejemplo.

## 8. Notas

- Los endpoints de escritura requieren JWT con rol `ADMIN`.
- Documentar en el README el criterio FEFO y el manejo de vencimientos.
- No devolver datos sensibles de la obra social del cliente.
