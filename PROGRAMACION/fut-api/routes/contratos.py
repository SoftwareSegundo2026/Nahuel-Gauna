from flask import Blueprint, jsonify, request
from database import get_db

bp = Blueprint('contratos', __name__)


@bp.get('/contratos')
def listar_contratos():
    db = get_db()
    jugador_id = request.args.get('jugador_id')
    equipo_id = request.args.get('equipo_id')
    activo = request.args.get('activo')

    query = """
        SELECT co.*,
               j.nombre || ' ' || j.apellido AS jugador,
               c.nombre AS club
        FROM contratos co
        JOIN jugadores j ON co.jugador_id = j.id
        JOIN equipos e ON co.equipo_id = e.id
        JOIN clubes c ON e.club_id = c.id
        WHERE 1=1
    """
    params = []
    if jugador_id:
        query += " AND co.jugador_id = ?"
        params.append(jugador_id)
    if equipo_id:
        query += " AND co.equipo_id = ?"
        params.append(equipo_id)
    if activo is not None:
        if activo.lower() == 'true':
            query += " AND co.fecha_fin IS NULL"
        elif activo.lower() == 'false':
            query += " AND co.fecha_fin IS NOT NULL"
    query += " ORDER BY co.fecha_inicio"

    rows = db.execute(query, params).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/mercado-pases')
def mercado_pases():
    db = get_db()
    rows = db.execute("""
        SELECT co.id, co.fecha_inicio, co.fecha_fin, co.precio_traspaso,
               j.nombre || ' ' || j.apellido AS jugador,
               c.nombre AS club_destino,
               t.nombre AS torneo
        FROM contratos co
        JOIN jugadores j ON co.jugador_id = j.id
        JOIN equipos e ON co.equipo_id = e.id
        JOIN clubes c ON e.club_id = c.id
        JOIN torneos t ON e.torneo_id = t.id
        WHERE co.precio_traspaso IS NOT NULL
        ORDER BY co.precio_traspaso DESC
    """).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.post('/contratos')
def crear_contrato():
    data = request.get_json()
    if not data or not all(k in data for k in ('jugador_id', 'equipo_id', 'fecha_inicio')):
        return jsonify({"error": "jugador_id, equipo_id y fecha_inicio son obligatorios"}), 400
    db = get_db()
    if not db.execute("SELECT id FROM jugadores WHERE id = ?", (data['jugador_id'],)).fetchone():
        return jsonify({"error": "jugador_id no existe"}), 400
    if not db.execute("SELECT id FROM equipos WHERE id = ?", (data['equipo_id'],)).fetchone():
        return jsonify({"error": "equipo_id no existe"}), 400
    cur = db.execute(
        "INSERT INTO contratos (jugador_id, equipo_id, fecha_inicio, fecha_fin, precio_traspaso) "
        "VALUES (?, ?, ?, ?, ?)",
        (data['jugador_id'], data['equipo_id'], data['fecha_inicio'],
         data.get('fecha_fin'), data.get('precio_traspaso'))
    )
    db.commit()
    new = db.execute("SELECT * FROM contratos WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(dict(new)), 201


@bp.put('/contratos/<int:id>')
def actualizar_contrato(id):
    db = get_db()
    if not db.execute("SELECT id FROM contratos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Contrato no encontrado"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "Datos requeridos"}), 400
    allowed = {'jugador_id', 'equipo_id', 'fecha_inicio', 'fecha_fin', 'precio_traspaso'}
    fields = {k: v for k, v in data.items() if k in allowed}
    if not fields:
        return jsonify({"error": "Sin campos válidos para actualizar"}), 400
    if 'jugador_id' in fields and not db.execute(
            "SELECT id FROM jugadores WHERE id = ?", (fields['jugador_id'],)).fetchone():
        return jsonify({"error": "jugador_id no existe"}), 400
    if 'equipo_id' in fields and not db.execute(
            "SELECT id FROM equipos WHERE id = ?", (fields['equipo_id'],)).fetchone():
        return jsonify({"error": "equipo_id no existe"}), 400
    set_clause = ', '.join(f"{k} = ?" for k in fields)
    db.execute(f"UPDATE contratos SET {set_clause} WHERE id = ?", [*fields.values(), id])
    db.commit()
    updated = db.execute("SELECT * FROM contratos WHERE id = ?", (id,)).fetchone()
    return jsonify(dict(updated))


@bp.delete('/contratos/<int:id>')
def cancelar_contrato(id):
    db = get_db()
    if not db.execute("SELECT id FROM contratos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Contrato no encontrado"}), 404
    db.execute("DELETE FROM contratos WHERE id = ?", (id,))
    db.commit()
    return jsonify({"message": "Contrato cancelado"})
