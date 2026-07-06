import sqlite3
import json
import os

from database import DATABASE

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')


def load_json(filename):
    with open(os.path.join(DATA_DIR, filename), encoding='utf-8') as f:
        return json.load(f)


def create_tables(conn):
    conn.executescript("""
        PRAGMA foreign_keys = OFF;

        DROP TABLE IF EXISTS campeonatos_ganados;
        DROP TABLE IF EXISTS contratos;
        DROP TABLE IF EXISTS partidos;
        DROP TABLE IF EXISTS equipos;
        DROP TABLE IF EXISTS jugadores;
        DROP TABLE IF EXISTS torneos;
        DROP TABLE IF EXISTS temporadas;
        DROP TABLE IF EXISTS ligas;
        DROP TABLE IF EXISTS clubes;
        DROP TABLE IF EXISTS ciudades;
        DROP TABLE IF EXISTS provincias;
        DROP TABLE IF EXISTS paises;

        CREATE TABLE paises (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            codigo_iso TEXT NOT NULL
        );

        CREATE TABLE provincias (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            pais_id INTEGER NOT NULL,
            FOREIGN KEY (pais_id) REFERENCES paises(id)
        );

        CREATE TABLE ciudades (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            provincia_id INTEGER NOT NULL,
            FOREIGN KEY (provincia_id) REFERENCES provincias(id)
        );

        CREATE TABLE clubes (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            ciudad_id INTEGER NOT NULL,
            fundacion INTEGER,
            estadio TEXT,
            capacidad INTEGER,
            FOREIGN KEY (ciudad_id) REFERENCES ciudades(id)
        );

        CREATE TABLE ligas (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            pais_id INTEGER NOT NULL,
            categoria INTEGER,
            tipo TEXT,
            FOREIGN KEY (pais_id) REFERENCES paises(id)
        );

        CREATE TABLE temporadas (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL
        );

        CREATE TABLE torneos (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            liga_id INTEGER NOT NULL,
            temporada_id INTEGER NOT NULL,
            fecha_inicio TEXT,
            fecha_fin TEXT,
            FOREIGN KEY (liga_id) REFERENCES ligas(id),
            FOREIGN KEY (temporada_id) REFERENCES temporadas(id)
        );

        CREATE TABLE equipos (
            id INTEGER PRIMARY KEY,
            club_id INTEGER NOT NULL,
            torneo_id INTEGER NOT NULL,
            grupo TEXT,
            FOREIGN KEY (club_id) REFERENCES clubes(id),
            FOREIGN KEY (torneo_id) REFERENCES torneos(id)
        );

        CREATE TABLE jugadores (
            id INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            apellido TEXT NOT NULL,
            fecha_nacimiento TEXT,
            nacionalidad_id INTEGER,
            posicion TEXT,
            FOREIGN KEY (nacionalidad_id) REFERENCES paises(id)
        );

        CREATE TABLE partidos (
            id INTEGER PRIMARY KEY,
            torneo_id INTEGER NOT NULL,
            equipo_local_id INTEGER NOT NULL,
            equipo_visitante_id INTEGER NOT NULL,
            fecha TEXT,
            goles_local INTEGER,
            goles_visitante INTEGER,
            FOREIGN KEY (torneo_id) REFERENCES torneos(id),
            FOREIGN KEY (equipo_local_id) REFERENCES equipos(id),
            FOREIGN KEY (equipo_visitante_id) REFERENCES equipos(id)
        );

        CREATE TABLE contratos (
            id INTEGER PRIMARY KEY,
            jugador_id INTEGER NOT NULL,
            equipo_id INTEGER NOT NULL,
            fecha_inicio TEXT,
            fecha_fin TEXT,
            precio_traspaso INTEGER,
            FOREIGN KEY (jugador_id) REFERENCES jugadores(id),
            FOREIGN KEY (equipo_id) REFERENCES equipos(id)
        );

        CREATE TABLE campeonatos_ganados (
            id INTEGER PRIMARY KEY,
            equipo_id INTEGER NOT NULL,
            torneo_id INTEGER NOT NULL,
            posicion TEXT,
            FOREIGN KEY (equipo_id) REFERENCES equipos(id),
            FOREIGN KEY (torneo_id) REFERENCES torneos(id)
        );

        PRAGMA foreign_keys = ON;
    """)


def load_data(conn):
    paises = load_json('paises.json')
    conn.executemany(
        "INSERT INTO paises (id, nombre, codigo_iso) VALUES (:id, :nombre, :codigo_iso)",
        paises
    )
    print(f"  paises: {len(paises)} registros")

    provincias = load_json('provincias.json')
    conn.executemany(
        "INSERT INTO provincias (id, nombre, pais_id) VALUES (:id, :nombre, :pais_id)",
        provincias
    )
    print(f"  provincias: {len(provincias)} registros")

    ciudades = load_json('ciudades.json')
    conn.executemany(
        "INSERT INTO ciudades (id, nombre, provincia_id) VALUES (:id, :nombre, :provincia_id)",
        ciudades
    )
    print(f"  ciudades: {len(ciudades)} registros")

    clubes = load_json('clubes.json')
    conn.executemany(
        "INSERT INTO clubes (id, nombre, ciudad_id, fundacion, estadio, capacidad) "
        "VALUES (:id, :nombre, :ciudad_id, :fundacion, :estadio, :capacidad)",
        clubes
    )
    print(f"  clubes: {len(clubes)} registros")

    ligas = load_json('ligas.json')
    conn.executemany(
        "INSERT INTO ligas (id, nombre, pais_id, categoria, tipo) "
        "VALUES (:id, :nombre, :pais_id, :categoria, :tipo)",
        ligas
    )
    print(f"  ligas: {len(ligas)} registros")

    temporadas = load_json('temporadas.json')
    conn.executemany(
        "INSERT INTO temporadas (id, nombre) VALUES (:id, :nombre)",
        temporadas
    )
    print(f"  temporadas: {len(temporadas)} registros")

    torneos = load_json('torneos.json')
    conn.executemany(
        "INSERT INTO torneos (id, nombre, liga_id, temporada_id, fecha_inicio, fecha_fin) "
        "VALUES (:id, :nombre, :liga_id, :temporada_id, :fecha_inicio, :fecha_fin)",
        torneos
    )
    print(f"  torneos: {len(torneos)} registros")

    equipos = load_json('equipos.json')
    conn.executemany(
        "INSERT INTO equipos (id, club_id, torneo_id, grupo) VALUES (:id, :club_id, :torneo_id, :grupo)",
        equipos
    )
    print(f"  equipos: {len(equipos)} registros")

    jugadores = load_json('jugadores.json')
    conn.executemany(
        "INSERT INTO jugadores (id, nombre, apellido, fecha_nacimiento, nacionalidad_id, posicion) "
        "VALUES (:id, :nombre, :apellido, :fecha_nacimiento, :nacionalidad_id, :posicion)",
        jugadores
    )
    print(f"  jugadores: {len(jugadores)} registros")

    partidos = load_json('partidos.json')
    conn.executemany(
        "INSERT INTO partidos (id, torneo_id, equipo_local_id, equipo_visitante_id, fecha, goles_local, goles_visitante) "
        "VALUES (:id, :torneo_id, :equipo_local_id, :equipo_visitante_id, :fecha, :goles_local, :goles_visitante)",
        partidos
    )
    print(f"  partidos: {len(partidos)} registros")

    contratos = load_json('contratos.json')
    conn.executemany(
        "INSERT INTO contratos (id, jugador_id, equipo_id, fecha_inicio, fecha_fin, precio_traspaso) "
        "VALUES (:id, :jugador_id, :equipo_id, :fecha_inicio, :fecha_fin, :precio_traspaso)",
        contratos
    )
    print(f"  contratos: {len(contratos)} registros")

    campeonatos = load_json('campeonatos_ganados.json')
    conn.executemany(
        "INSERT INTO campeonatos_ganados (id, equipo_id, torneo_id, posicion) "
        "VALUES (:id, :equipo_id, :torneo_id, :posicion)",
        campeonatos
    )
    print(f"  campeonatos_ganados: {len(campeonatos)} registros")


if __name__ == '__main__':
    os.makedirs(os.path.dirname(DATABASE), exist_ok=True)
    print(f"Base de datos: {DATABASE}")
    conn = sqlite3.connect(DATABASE)
    try:
        print("Creando tablas...")
        create_tables(conn)
        print("Cargando datos...")
        load_data(conn)
        conn.commit()
        print("¡Listo! Base de datos cargada exitosamente.")
    except Exception as e:
        conn.rollback()
        print(f"Error: {e}")
        raise
    finally:
        conn.close()
