from flask import Blueprint, jsonify, request
from database import get_db

bp = Blueprint('partidos', __name__)


@bp.get('/partidos')
def listar_partidos():
    db = get_db()
    torneo_id = request.args.get('torneo_id')
    equipo_id = request.args.get('equipo_id')
    fecha_desde = request.args.get('fecha_desde')
    fecha_hasta = request.args.get('fecha_hasta')

    query = """
        SELECT p.*,
               cl.nombre AS club_local,
               cv.nombre AS club_visitante
        FROM partidos p
        JOIN equipos el ON p.equipo_local_id = el.id
        JOIN clubes cl ON el.club_id = cl.id
        JOIN equipos ev ON p.equipo_visitante_id = ev.id
        JOIN clubes cv ON ev.club_id = cv.id
        WHERE 1=1
    """
    params = []
    if torneo_id:
        query += " AND p.torneo_id = ?"
        params.append(torneo_id)
    if equipo_id:
        query += " AND (p.equipo_local_id = ? OR p.equipo_visitante_id = ?)"
        params.extend([equipo_id, equipo_id])
    if fecha_desde:
        query += " AND p.fecha >= ?"
        params.append(fecha_desde)
    if fecha_hasta:
        query += " AND p.fecha <= ?"
        params.append(fecha_hasta)
    query += " ORDER BY p.fecha"

    rows = db.execute(query, params).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.post('/partidos')
def crear_partido():
    data = request.get_json()
    required = ('torneo_id', 'equipo_local_id', 'equipo_visitante_id',
                'fecha', 'goles_local', 'goles_visitante')
    if not data or not all(k in data for k in required):
        return jsonify({"error": f"Campos requeridos: {', '.join(required)}"}), 400
    db = get_db()
    if not db.execute("SELECT id FROM torneos WHERE id = ?", (data['torneo_id'],)).fetchone():
        return jsonify({"error": "torneo_id no existe"}), 400
    if not db.execute("SELECT id FROM equipos WHERE id = ?", (data['equipo_local_id'],)).fetchone():
        return jsonify({"error": "equipo_local_id no existe"}), 400
    if not db.execute("SELECT id FROM equipos WHERE id = ?", (data['equipo_visitante_id'],)).fetchone():
        return jsonify({"error": "equipo_visitante_id no existe"}), 400
    cur = db.execute(
        "INSERT INTO partidos "
        "(torneo_id, equipo_local_id, equipo_visitante_id, fecha, goles_local, goles_visitante) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        (data['torneo_id'], data['equipo_local_id'], data['equipo_visitante_id'],
         data['fecha'], data['goles_local'], data['goles_visitante'])
    )
    db.commit()
    new = db.execute("SELECT * FROM partidos WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(dict(new)), 201


@bp.put('/partidos/<int:id>')
def actualizar_partido(id):
    db = get_db()
    if not db.execute("SELECT id FROM partidos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Partido no encontrado"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "Datos requeridos"}), 400
    allowed = {'torneo_id', 'equipo_local_id', 'equipo_visitante_id',
               'fecha', 'goles_local', 'goles_visitante'}
    fields = {k: v for k, v in data.items() if k in allowed}
    if not fields:
        return jsonify({"error": "Sin campos válidos para actualizar"}), 400
    if 'torneo_id' in fields and not db.execute(
            "SELECT id FROM torneos WHERE id = ?", (fields['torneo_id'],)).fetchone():
        return jsonify({"error": "torneo_id no existe"}), 400
    if 'equipo_local_id' in fields and not db.execute(
            "SELECT id FROM equipos WHERE id = ?", (fields['equipo_local_id'],)).fetchone():
        return jsonify({"error": "equipo_local_id no existe"}), 400
    if 'equipo_visitante_id' in fields and not db.execute(
            "SELECT id FROM equipos WHERE id = ?", (fields['equipo_visitante_id'],)).fetchone():
        return jsonify({"error": "equipo_visitante_id no existe"}), 400
    set_clause = ', '.join(f"{k} = ?" for k in fields)
    db.execute(f"UPDATE partidos SET {set_clause} WHERE id = ?", [*fields.values(), id])
    db.commit()
    updated = db.execute("SELECT * FROM partidos WHERE id = ?", (id,)).fetchone()
    return jsonify(dict(updated))


@bp.delete('/partidos/<int:id>')
def eliminar_partido(id):
    db = get_db()
    if not db.execute("SELECT id FROM partidos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Partido no encontrado"}), 404
    db.execute("DELETE FROM partidos WHERE id = ?", (id,))
    db.commit()
    return jsonify({"message": "Partido eliminado"})
