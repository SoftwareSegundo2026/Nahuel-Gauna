from flask import Blueprint, jsonify, request
from database import get_db

bp = Blueprint('jugadores', __name__)


@bp.get('/jugadores')
def listar_jugadores():
    db = get_db()
    posicion = request.args.get('posicion')
    nacionalidad_id = request.args.get('nacionalidad_id')

    query = """
        SELECT j.*, p.nombre AS nacionalidad
        FROM jugadores j
        LEFT JOIN paises p ON j.nacionalidad_id = p.id
        WHERE 1=1
    """
    params = []
    if posicion:
        query += " AND j.posicion = ?"
        params.append(posicion)
    if nacionalidad_id:
        query += " AND j.nacionalidad_id = ?"
        params.append(nacionalidad_id)
    query += " ORDER BY j.apellido, j.nombre"

    rows = db.execute(query, params).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/jugadores/<int:id>')
def detalle_jugador(id):
    db = get_db()
    jugador = db.execute("""
        SELECT j.*, p.nombre AS nacionalidad
        FROM jugadores j
        LEFT JOIN paises p ON j.nacionalidad_id = p.id
        WHERE j.id = ?
    """, (id,)).fetchone()
    if not jugador:
        return jsonify({"error": "Jugador no encontrado"}), 404
    contratos = db.execute("""
        SELECT co.id, co.fecha_inicio, co.fecha_fin, co.precio_traspaso,
               c.nombre AS club, t.nombre AS torneo
        FROM contratos co
        JOIN equipos e ON co.equipo_id = e.id
        JOIN clubes c ON e.club_id = c.id
        JOIN torneos t ON e.torneo_id = t.id
        WHERE co.jugador_id = ?
        ORDER BY co.fecha_inicio
    """, (id,)).fetchall()
    result = dict(jugador)
    result['contratos'] = [dict(c) for c in contratos]
    return jsonify(result)


@bp.get('/jugadores/<int:id>/trayectoria')
def trayectoria_jugador(id):
    db = get_db()
    jugador = db.execute(
        "SELECT id, nombre, apellido FROM jugadores WHERE id = ?", (id,)
    ).fetchone()
    if not jugador:
        return jsonify({"error": "Jugador no encontrado"}), 404
    trayectoria = db.execute("""
        SELECT co.id, co.fecha_inicio, co.fecha_fin, co.precio_traspaso,
               c.id AS club_id, c.nombre AS club,
               t.id AS torneo_id, t.nombre AS torneo
        FROM contratos co
        JOIN equipos e ON co.equipo_id = e.id
        JOIN clubes c ON e.club_id = c.id
        JOIN torneos t ON e.torneo_id = t.id
        WHERE co.jugador_id = ?
        ORDER BY co.fecha_inicio
    """, (id,)).fetchall()
    return jsonify({
        "jugador": dict(jugador),
        "trayectoria": [dict(r) for r in trayectoria],
    })


@bp.post('/jugadores')
def crear_jugador():
    data = request.get_json()
    if not data or 'nombre' not in data or 'apellido' not in data:
        return jsonify({"error": "nombre y apellido son obligatorios"}), 400
    db = get_db()
    cur = db.execute(
        "INSERT INTO jugadores (nombre, apellido, fecha_nacimiento, nacionalidad_id, posicion) "
        "VALUES (?, ?, ?, ?, ?)",
        (data['nombre'], data['apellido'], data.get('fecha_nacimiento'),
         data.get('nacionalidad_id'), data.get('posicion'))
    )
    db.commit()
    new = db.execute("SELECT * FROM jugadores WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(dict(new)), 201


@bp.put('/jugadores/<int:id>')
def actualizar_jugador(id):
    db = get_db()
    if not db.execute("SELECT id FROM jugadores WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Jugador no encontrado"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "Datos requeridos"}), 400
    allowed = {'nombre', 'apellido', 'fecha_nacimiento', 'nacionalidad_id', 'posicion'}
    fields = {k: v for k, v in data.items() if k in allowed}
    if not fields:
        return jsonify({"error": "Sin campos válidos para actualizar"}), 400
    set_clause = ', '.join(f"{k} = ?" for k in fields)
    db.execute(f"UPDATE jugadores SET {set_clause} WHERE id = ?", [*fields.values(), id])
    db.commit()
    updated = db.execute("SELECT * FROM jugadores WHERE id = ?", (id,)).fetchone()
    return jsonify(dict(updated))


@bp.delete('/jugadores/<int:id>')
def eliminar_jugador(id):
    db = get_db()
    if not db.execute("SELECT id FROM jugadores WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Jugador no encontrado"}), 404
    db.execute("DELETE FROM contratos WHERE jugador_id = ?", (id,))
    db.execute("DELETE FROM jugadores WHERE id = ?", (id,))
    db.commit()
    return jsonify({"message": "Jugador eliminado"})
