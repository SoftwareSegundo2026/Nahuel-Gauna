from flask import Blueprint, jsonify, request
from database import get_db

bp = Blueprint('ligas', __name__)


def _calcular_tabla(torneo_id, db):
    equipos = db.execute("""
        SELECT e.id, c.nombre AS club, e.grupo
        FROM equipos e
        JOIN clubes c ON e.club_id = c.id
        WHERE e.torneo_id = ?
    """, (torneo_id,)).fetchall()

    tabla = []
    for eq in equipos:
        eq_id = eq['id']
        locales = db.execute(
            "SELECT goles_local, goles_visitante FROM partidos "
            "WHERE torneo_id = ? AND equipo_local_id = ?",
            (torneo_id, eq_id)
        ).fetchall()
        visitantes = db.execute(
            "SELECT goles_local, goles_visitante FROM partidos "
            "WHERE torneo_id = ? AND equipo_visitante_id = ?",
            (torneo_id, eq_id)
        ).fetchall()

        pj = len(locales) + len(visitantes)
        pg = pe = pp = gf = gc = 0

        for p in locales:
            gf += p['goles_local']
            gc += p['goles_visitante']
            if p['goles_local'] > p['goles_visitante']:
                pg += 1
            elif p['goles_local'] == p['goles_visitante']:
                pe += 1
            else:
                pp += 1

        for p in visitantes:
            gf += p['goles_visitante']
            gc += p['goles_local']
            if p['goles_visitante'] > p['goles_local']:
                pg += 1
            elif p['goles_visitante'] == p['goles_local']:
                pe += 1
            else:
                pp += 1

        tabla.append({
            'equipo_id': eq_id,
            'club': eq['club'],
            'grupo': eq['grupo'],
            'pj': pj,
            'pg': pg,
            'pe': pe,
            'pp': pp,
            'gf': gf,
            'gc': gc,
            'dg': gf - gc,
            'puntos': pg * 3 + pe,
        })

    return sorted(tabla, key=lambda x: (-x['puntos'], -x['dg'], -x['gf']))


@bp.get('/ligas')
def listar_ligas():
    db = get_db()
    pais_id = request.args.get('pais_id')
    if pais_id:
        rows = db.execute(
            "SELECT * FROM ligas WHERE pais_id = ? ORDER BY nombre", (pais_id,)
        ).fetchall()
    else:
        rows = db.execute("SELECT * FROM ligas ORDER BY nombre").fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/ligas/<int:id>')
def detalle_liga(id):
    db = get_db()
    liga = db.execute("SELECT * FROM ligas WHERE id = ?", (id,)).fetchone()
    if not liga:
        return jsonify({"error": "Liga no encontrada"}), 404
    torneos = db.execute(
        "SELECT * FROM torneos WHERE liga_id = ? ORDER BY fecha_inicio", (id,)
    ).fetchall()
    result = dict(liga)
    result['torneos'] = [dict(t) for t in torneos]
    return jsonify(result)


@bp.get('/torneos')
def listar_torneos():
    db = get_db()
    liga_id = request.args.get('liga_id')
    temporada_id = request.args.get('temporada_id')

    query = "SELECT * FROM torneos WHERE 1=1"
    params = []
    if liga_id:
        query += " AND liga_id = ?"
        params.append(liga_id)
    if temporada_id:
        query += " AND temporada_id = ?"
        params.append(temporada_id)
    query += " ORDER BY nombre"

    rows = db.execute(query, params).fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/torneos/<int:id>')
def detalle_torneo(id):
    db = get_db()
    torneo = db.execute("SELECT * FROM torneos WHERE id = ?", (id,)).fetchone()
    if not torneo:
        return jsonify({"error": "Torneo no encontrado"}), 404
    result = dict(torneo)
    result['tabla'] = _calcular_tabla(id, db)
    return jsonify(result)


@bp.get('/torneos/<int:id>/tabla')
def tabla_posiciones(id):
    db = get_db()
    torneo = db.execute("SELECT id, nombre FROM torneos WHERE id = ?", (id,)).fetchone()
    if not torneo:
        return jsonify({"error": "Torneo no encontrado"}), 404
    return jsonify({
        "torneo_id": id,
        "torneo": torneo['nombre'],
        "tabla": _calcular_tabla(id, db),
    })


@bp.post('/torneos')
def crear_torneo():
    data = request.get_json()
    if not data or not all(k in data for k in ('nombre', 'liga_id', 'temporada_id')):
        return jsonify({"error": "nombre, liga_id y temporada_id son obligatorios"}), 400
    db = get_db()
    if not db.execute("SELECT id FROM ligas WHERE id = ?", (data['liga_id'],)).fetchone():
        return jsonify({"error": "liga_id no existe"}), 400
    if not db.execute("SELECT id FROM temporadas WHERE id = ?", (data['temporada_id'],)).fetchone():
        return jsonify({"error": "temporada_id no existe"}), 400
    cur = db.execute(
        "INSERT INTO torneos (nombre, liga_id, temporada_id, fecha_inicio, fecha_fin) "
        "VALUES (?, ?, ?, ?, ?)",
        (data['nombre'], data['liga_id'], data['temporada_id'],
         data.get('fecha_inicio'), data.get('fecha_fin'))
    )
    db.commit()
    new = db.execute("SELECT * FROM torneos WHERE id = ?", (cur.lastrowid,)).fetchone()
    return jsonify(dict(new)), 201


@bp.put('/torneos/<int:id>')
def actualizar_torneo(id):
    db = get_db()
    if not db.execute("SELECT id FROM torneos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Torneo no encontrado"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "Datos requeridos"}), 400
    allowed = {'nombre', 'liga_id', 'temporada_id', 'fecha_inicio', 'fecha_fin'}
    fields = {k: v for k, v in data.items() if k in allowed}
    if not fields:
        return jsonify({"error": "Sin campos válidos para actualizar"}), 400
    if 'liga_id' in fields and not db.execute(
            "SELECT id FROM ligas WHERE id = ?", (fields['liga_id'],)).fetchone():
        return jsonify({"error": "liga_id no existe"}), 400
    if 'temporada_id' in fields and not db.execute(
            "SELECT id FROM temporadas WHERE id = ?", (fields['temporada_id'],)).fetchone():
        return jsonify({"error": "temporada_id no existe"}), 400
    set_clause = ', '.join(f"{k} = ?" for k in fields)
    db.execute(f"UPDATE torneos SET {set_clause} WHERE id = ?", [*fields.values(), id])
    db.commit()
    updated = db.execute("SELECT * FROM torneos WHERE id = ?", (id,)).fetchone()
    return jsonify(dict(updated))


@bp.delete('/torneos/<int:id>')
def eliminar_torneo(id):
    db = get_db()
    if not db.execute("SELECT id FROM torneos WHERE id = ?", (id,)).fetchone():
        return jsonify({"error": "Torneo no encontrado"}), 404
    if db.execute("SELECT id FROM equipos WHERE torneo_id = ? LIMIT 1", (id,)).fetchone():
        return jsonify({"error": "El torneo tiene equipos asociados y no puede eliminarse"}), 400
    db.execute("DELETE FROM torneos WHERE id = ?", (id,))
    db.commit()
    return jsonify({"message": "Torneo eliminado"})
