from flask import Blueprint, jsonify, request
from database import get_db

bp = Blueprint('clubes', __name__)


@bp.get('/clubes')
def listar_clubes():
    db = get_db()
    rows = db.execute("SELECT * FROM clubes ORDER BY nombre").fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/clubes/<int:id>')
def detalle_club(id):
    db = get_db()
    row = db.execute("""
        SELECT c.*,
               ci.nombre AS ciudad,
               pr.nombre AS provincia,
               pa.nombre AS pais
        FROM clubes c
        JOIN ciudades ci ON c.ciudad_id = ci.id
        JOIN provincias pr ON ci.provincia_id = pr.id
        JOIN paises pa ON pr.pais_id = pa.id
        WHERE c.id = ?
    """, (id,)).fetchone()
    if not row:
        return jsonify({"error": "Club no encontrado"}), 404
    result = dict(row)
    equipos = db.execute("""
        SELECT e.id, e.grupo, t.nombre AS torneo, t.id AS torneo_id
        FROM equipos e
        JOIN torneos t ON e.torneo_id = t.id
        WHERE e.club_id = ?
        ORDER BY t.nombre
    """, (id,)).fetchall()
    result['equipos'] = [dict(e) for e in equipos]
    return jsonify(result)


@bp.post('/clubes')
def crear_club():
    data = request.get_json()
    if not data or 'nombre' not in data or 'ciudad_id' not in data:
        return jsonify({"error": "nombre y ciudad_id son obligatorios"}), 400
    db = get_db()
    if not db.execute("SELECT id FROM ciudades WHERE id = ?", (data['ciudad_id'],)).fetchone():
        return jsonify({"error": "ciudad_id no existe"}), 400
    cur = db.execute(
        "INSERT INTO clubes (nombre, ciudad_id, fundacion, estadio, capacidad) VALUES (?, ?, ?, ?, ?)",
        (data['nombre'], data['ciudad_id'], data.get('fundacion'),
         data.get('estadio'), data.get('capacidad'))
    )
    db.commit()
    new = db.execute("SELECT * FROM clubes WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(dict(new)), 201


@bp.put('/clubes/<int:id>')
def actualizar_club(id):
    db = get_db()
    if not db.execute("SELECT id FROM clubes WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Club no encontrado"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "Datos requeridos"}), 400
    allowed = {'nombre', 'ciudad_id', 'fundacion', 'estadio', 'capacidad'}
    fields = {k: v for k, v in data.items() if k in allowed}
    if not fields:
        return jsonify({"error": "Sin campos válidos para actualizar"}), 400
    if 'ciudad_id' in fields and not db.execute(
            "SELECT id FROM ciudades WHERE id = ?", (fields['ciudad_id'],)).fetchone():
        return jsonify({"error": "ciudad_id no existe"}), 400
    set_clause = ', '.join(f"{k} = ?" for k in fields)
    db.execute(f"UPDATE clubes SET {set_clause} WHERE id = ?", [*fields.values(), id])
    db.commit()
    updated = db.execute("SELECT * FROM clubes WHERE id = ?", (id,)).fetchone()
    return jsonify(dict(updated))


@bp.delete('/clubes/<int:id>')
def eliminar_club(id):
    db = get_db()
    if not db.execute("SELECT id FROM clubes WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Club no encontrado"}), 404
    if db.execute("SELECT id FROM equipos WHERE club_id = ? LIMIT 1", (id,)).fetchone():
        return jsonify({"error": "El club tiene equipos asociados y no puede eliminarse"}), 400
    db.execute("DELETE FROM clubes WHERE id = ?", (id,))
    db.commit()
    return jsonify({"message": "Club eliminado"})
