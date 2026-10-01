# Cuestionario múltiple choice — Backend
## Gauna

Cada pregunta vale 1 punto (total 10).
Al finalizar, se realizarán preguntas orales sobre lo respondido.
En algunas preguntas ninguna opción es correcta: marcá 'Ninguna de las anteriores' y justificá.

**1.** ¿Por qué SQLite está bien para desarrollo/ejemplos pero no se recomienda para alta concurrencia? ¿Qué alternativa se plantea?

[ ] A) PostgreSQL es un archivo más simple que SQLite.
[ ] B) No hay diferencia entre ambos.
[ ] C) SQLite es lo mejor para producción con muchos usuarios.
[ ] D) SQLite requiere un servidor dedicado como PostgreSQL para funcionar.
[x] Ninguna de las anteriores — Justifique: SQLite es una base de datos embebida que no requiere servidor, pero tiene concurrencia de escritura limitada. PostgreSQL es un servidor preparado para manejar muchas conexiones simultáneas.

**2.** ¿Qué significa el caso borde "jugador sin contrato" o "torneo sin iniciar (fecha_fin null)" y por qué el código debe manejarlo?

[ ] A) El código puede asumir que esos datos siempre existen.
[x] B) Son situaciones válidas (jugador sin contrato, torneo sin terminar) que el código debe manejar sin fallar.
[ ] C) No pueden existir; se eliminan de los datos.
[ ] D) Son errores que deben tirar una excepción siempre.
[ ] Ninguna de las anteriores — Justifique: _______________________________

**3.** ¿Qué información NO debe viajar nunca en la respuesta de un usuario y por qué? (pensá en el esquema `User`).

[ ] A) El id del usuario, que no debe mostrarse.
[x] B) La contraseña (ni siquiera su hash); se guarda hasheada y solo se compara al momento de autenticar.
[ ] C) El correo, que debe quedar oculto siempre.
[ ] D) El nombre de usuario, que es secreto.
[ ] Ninguna de las anteriores — Justifique: _______________________________

**4.** ¿Qué es la autenticación con JWT y por qué es necesaria en esta API? ¿Qué pasaría si no existiera?

[ ] A) Una base de datos que guarda las contraseñas de los usuarios.
[ ] B) Un método HTTP para crear registros nuevos.
[ ] C) Un archivo de configuración para conectar la app a internet.
[x] D) Un token que identifica al usuario y viaja en cada petición; sin él cualquiera podría crear, modificar o borrar datos.
[ ] Ninguna de las anteriores — Justifique: _______________________________

**5.** ¿Por qué el proyecto usa un ORM (SQLAlchemy) en lugar de escribir SQL "a mano" en todo? ¿Qué aporta?

[ ] A) Es una base de datos embebida en el navegador.
[ ] B) Es un lenguaje para escribir consultas SQL más difíciles.
[ ] C) Obliga a escribir SQL a mano en cada operación.
[ ] D) Es una técnica que obliga a escribir cada consulta dos veces para mayor seguridad.
[x] Ninguna de las anteriores — Justifique: SQLAlchemy es un ORM que representa tablas como modelos u objetos, centraliza las consultas y evita escribir SQL manual para cada operación.

**6.** En Django (proyecto `myfirstpj`), ¿qué es una migración y para qué se usa?

[ ] A) Un script que borra toda la base de datos.
[ ] B) Un framework de JavaScript para el frontend.
[ ] C) Una copia de seguridad manual de los datos.
[x] D) Es un archivo que registra cambios en modelos/tablas y los aplica de forma ordenada y reproducible.
[ ] Ninguna de las anteriores — Justifique: _______________________________

**7.** ¿Qué es la documentación interactiva (Swagger UI / ReDoc) y por qué es útil en un proyecto de API?

[ ] A) Una base de datos de prueba.
[x] B) Es una interfaz generada automáticamente que muestra los endpoints y permite probarlos desde el navegador.
[ ] C) Un servidor de producción.
[ ] D) Un editor de código para escribir Python.
[ ] Ninguna de las anteriores — Justifique: _______________________________

**8.** ¿Qué diferencia hay entre GET, POST, PATCH/PUT y DELETE? Da un ejemplo de cada uno con el catálogo de artistas.

[ ] A) Todos hacen lo mismo: leer datos del servidor.
[ ] B) POST y PATCH son para leer; GET y DELETE para escribir.
[ ] C) GET borra y DELETE crea nuevos registros.
[x] D) GET lee, POST crea, PATCH/PUT actualiza y DELETE elimina; cada uno mapea una operación CRUD.
[ ] Ninguna de las anteriores — Justifique: _______________________________

Ejemplos con artistas: `GET /artistas` lista artistas, `POST /artistas` crea uno, `PATCH /artistas/{id}` o `PUT /artistas/{id}` actualiza uno y `DELETE /artistas/{id}` lo elimina.

**9.** ¿Qué es el "activity logging" (tabla `Activity`) y para qué sirve registrar cada operación?

[ ] A) Borra el historial para que nadie vea qué pasó.
[ ] B) Guarda solo los errores que tira el servidor.
[ ] C) Es la tabla que guarda las preferencias de idioma y tema de cada usuario.
[ ] D) Es la tabla donde se guardan las imágenes.
[x] Ninguna de las anteriores — Justifique: Activity logging registra acciones relevantes, como quién creó, modificó o eliminó un recurso, para auditoría, trazabilidad y diagnóstico.

**10.** ¿Qué es una relación "muchos a muchos" y cómo se resuelve en la base? Da un ejemplo de fut-api.

[ ] A) Se resuelve duplicando los datos en ambas tablas.
[ ] B) Se resuelve con una clave foránea simple en una sola tabla.
[ ] C) No se puede modelar, se evita ese tipo de relación.
[x] D) Una relación de muchos a muchos se resuelve con una tabla intermedia (contratos) que guarda la relación y sus datos propios.
[ ] Ninguna de las anteriores — Justifique: _______________________________

Ejemplo: un jugador puede tener contratos con distintos equipos y un equipo puede contratar a distintos jugadores. La tabla `contratos` relaciona ambos y además guarda `fecha_inicio`, `fecha_fin` y `precio_traspaso`.
