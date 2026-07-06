from flask import Flask, render_template, jsonify
from routes.paises import bp as paises_bp
from routes.clubes import bp as clubes_bp
from routes.ligas import bp as ligas_bp
from routes.equipos import bp as equipos_bp
from routes.jugadores import bp as jugadores_bp
from routes.partidos import bp as partidos_bp
from routes.contratos import bp as contratos_bp
from routes.estadisticas import bp as estadisticas_bp
from database import close_db


def create_app():
    app = Flask(__name__)

    app.teardown_appcontext(close_db)

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"error": "Error interno del servidor"}), 500

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Recurso no encontrado"}), 404

    @app.get('/')
    def index():
        return render_template('index.html')

    app.register_blueprint(paises_bp)
    app.register_blueprint(clubes_bp)
    app.register_blueprint(ligas_bp)
    app.register_blueprint(equipos_bp)
    app.register_blueprint(jugadores_bp)
    app.register_blueprint(partidos_bp)
    app.register_blueprint(contratos_bp)
    app.register_blueprint(estadisticas_bp)

    return app


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)
