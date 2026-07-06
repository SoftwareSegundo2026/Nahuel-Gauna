from flask import Blueprint, jsonify, request
from database import get_db

bp = Blueprint('paises', __name__)


@bp.get('/paises')
def listar_paises():
    db = get_db()
    rows = db.execute("SELECT * FROM paises ORDER BY nombre").fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/paises/<int:id>')
def detalle_pais(id):
    db = get_db()
    pais = db.execute("SELECT * FROM paises WHERE id = ?", (id,)).fetchone()
    if not pais:
        return jsonify({"error": "País no encontrado"}), 404
    provincias = db.execute(
        "SELECT * FROM provincias WHERE pais_id = ? ORDER BY nombre", (id,)
    ).fetchall()
    result = dict(pais)
    result['provincias'] = [dict(p) for p in provincias]
    return jsonify(result)


@bp.get('/provincias')
def listar_provincias():
    db = get_db()
    pais_id = request.args.get('pais_id')
    if pais_id:
        rows = db.execute(
            "SELECT * FROM provincias WHERE pais_id = ? ORDER BY nombre", (pais_id,)
        ).fetchall()
    else:
        rows = db.execute("SELECT * FROM provincias ORDER BY nombre").fetchall()
    return jsonify([dict(r) for r in rows])


@bp.get('/ciudades')
def listar_ciudades():
    db = get_db()
    provincia_id = request.args.get('provincia_id')
    if provincia_id:
        rows = db.execute(
            "SELECT * FROM ciudades WHERE provincia_id = ? ORDER BY nombre", (provincia_id,)
        ).fetchall()
    else:
        rows = db.execute("SELECT * FROM ciudades ORDER BY nombre").fetchall()
    return jsonify([dict(r) for r in rows])
