from flask import Blueprint, jsonify, request
from database import get_db

bp = Blueprint('equipos', __name__)


@bp.get('/equipos')
def listar_equipos():
    db = get_db()
    club_id = request.args.get('club_id')
    torneo_id = request.args.get('torneo_id')

    query = """
        SELECT e.*, c.nombre AS club, t.nombre AS torneo
        FROM equipos e
        JOIN clubes c ON e.club_id = c.id
        JOIN torneos t ON e.torneo_id = t.id
        WHERE 1=1
    """
    params = []
    if club_id:
        query += " AND e.club_id = ?"
        params.append(club_id)
    if torneo_id:
        query += " AND e.torneo_id = ?"
        params.append(torneo_id)
    query += " ORDER BY c.nombre"

    rows = db.execute(query, params).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/equipos/<int:id>')
def detalle_equipo(id):
    db = get_db()
    row = db.execute("""
        SELECT e.*, c.nombre AS club, t.nombre AS torneo
        FROM equipos e
        JOIN clubes c ON e.club_id = c.id
        JOIN torneos t ON e.torneo_id = t.id
        WHERE e.id = ?
    """, (id,)).fetchone()
    if not row:
        return jsonify({"error": "Equipo no encontrado"}), 404
    result = dict(row)
    jugadores = db.execute("""
        SELECT j.id, j.nombre, j.apellido, j.posicion, co.fecha_inicio
        FROM contratos co
        JOIN jugadores j ON co.jugador_id = j.id
        WHERE co.equipo_id = ? AND co.fecha_fin IS NULL
        ORDER BY j.apellido
    """, (id,)).fetchall()
    result['jugadores_activos'] = [dict(j) for j in jugadores]
    return jsonify(result)


@bp.get('/equipos/<int:id>/partidos')
def partidos_equipo(id):
    db = get_db()
    if not db.execute("SELECT id FROM equipos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Equipo no encontrado"}), 404
    rows = db.execute("""
        SELECT p.*,
               cl.nombre AS club_local,
               cv.nombre AS club_visitante
        FROM partidos p
        JOIN equipos el ON p.equipo_local_id = el.id
        JOIN clubes cl ON el.club_id = cl.id
        JOIN equipos ev ON p.equipo_visitante_id = ev.id
        JOIN clubes cv ON ev.club_id = cv.id
        WHERE p.equipo_local_id = ? OR p.equipo_visitante_id = ?
        ORDER BY p.fecha
    """, (id, id)).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.post('/equipos')
def crear_equipo():
    data = request.get_json()
    if not data or 'club_id' not in data or 'torneo_id' not in data:
        return jsonify({"error": "club_id y torneo_id son obligatorios"}), 400
    db = get_db()
    if not db.execute("SELECT id FROM clubes WHERE id = ?", (data['club_id'],)).fetchone():
        return jsonify({"error": "club_id no existe"}), 400
    if not db.execute("SELECT id FROM torneos WHERE id = ?", (data['torneo_id'],)).fetchone():
        return jsonify({"error": "torneo_id no existe"}), 400
    cur = db.execute(
        "INSERT INTO equipos (club_id, torneo_id, grupo) VALUES (?, ?, ?)",
        (data['club_id'], data['torneo_id'], data.get('grupo'))
    )
    db.commit()
    new = db.execute("SELECT * FROM equipos WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(dict(new)), 201


@bp.put('/equipos/<int:id>')
def actualizar_equipo(id):
    db = get_db()
    if not db.execute("SELECT id FROM equipos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Equipo no encontrado"}), 404
    data = request.get_json()
    if not data or 'grupo' not in data:
        return jsonify({"error": "El campo 'grupo' es requerido"}), 400
    db.execute("UPDATE equipos SET grupo = ? WHERE id = ?", (data['grupo'], id))
    db.commit()
    updated = db.execute("SELECT * FROM equipos WHERE id = ?", (id,)).fetchone()
    return jsonify(dict(updated))


@bp.delete('/equipos/<int:id>')
def eliminar_equipo(id):
    db = get_db()
    if not db.execute("SELECT id FROM equipos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Equipo no encontrado"}), 404
    db.execute("DELETE FROM campeonatos_ganados WHERE equipo_id = ?", (id,))
    db.execute("DELETE FROM contratos WHERE equipo_id = ?", (id,))
    db.execute("DELETE FROM partidos WHERE equipo_local_id = ? OR equipo_visitante_id = ?", (id, id))
    db.execute("DELETE FROM equipos WHERE id = ?", (id,))
    db.commit()
    return jsonify({"message": "Equipo eliminado"})
