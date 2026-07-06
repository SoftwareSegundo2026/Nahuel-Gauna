from flask import Blueprint, jsonify
from database import get_db

bp = Blueprint('estadisticas', __name__)


@bp.get('/estadisticas')
def estadisticas():
    db = get_db()

    totales = {
        'paises': db.execute("SELECT COUNT(*) FROM paises").fetchone()[0],
        'clubes': db.execute("SELECT COUNT(*) FROM clubes").fetchone()[0],
        'jugadores': db.execute("SELECT COUNT(*) FROM jugadores").fetchone()[0],
        'torneos': db.execute("SELECT COUNT(*) FROM torneos").fetchone()[0],
        'partidos': db.execute("SELECT COUNT(*) FROM partidos").fetchone()[0],
        'contratos': db.execute("SELECT COUNT(*) FROM contratos").fetchone()[0],
    }

    clubes_con_mas_titulos = db.execute("""
        SELECT c.nombre AS club, COUNT(cg.id) AS titulos
        FROM campeonatos_ganados cg
        JOIN equipos e ON cg.equipo_id = e.id
        JOIN clubes c ON e.club_id = c.id
        WHERE cg.posicion = 'CAMPEON'
        GROUP BY c.id
        ORDER BY titulos DESC
        LIMIT 5
    """).fetchall()

    traspasos_mas_caros = db.execute("""
        SELECT j.nombre || ' ' || j.apellido AS jugador,
               c.nombre AS club_destino,
               co.precio_traspaso,
               co.fecha_inicio
        FROM contratos co
        JOIN jugadores j ON co.jugador_id = j.id
        JOIN equipos e ON co.equipo_id = e.id
        JOIN clubes c ON e.club_id = c.id
        WHERE co.precio_traspaso IS NOT NULL
        ORDER BY co.precio_traspaso DESC
        LIMIT 5
    """).fetchall()

    goles_por_torneo = db.execute("""
        SELECT t.nombre AS torneo,
               SUM(p.goles_local + p.goles_visitante) AS total_goles,
               COUNT(p.id) AS total_partidos
        FROM partidos p
        JOIN torneos t ON p.torneo_id = t.id
        GROUP BY p.torneo_id
        ORDER BY total_goles DESC
    """).fetchall()

    return jsonify({
        "totales": totales,
        "clubes_con_mas_titulos": [dict(r) for r in clubes_con_mas_titulos],
        "traspasos_mas_caros": [dict(r) for r in traspasos_mas_caros],
        "goles_por_torneo": [dict(r) for r in goles_por_torneo],
    })
