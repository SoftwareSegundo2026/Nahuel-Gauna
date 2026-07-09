export default function AboutPage() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-yellow-400 mb-2">Sobre mí</h1>
        <p className="text-gray-400">Información del alumno y descripción del proyecto</p>
      </header>

      {/* Datos del alumno */}
      <article className="bg-gray-800 rounded-xl p-6 mb-8 shadow-lg">
        <h2 className="text-xl font-semibold text-yellow-400 mb-4 flex items-center gap-2">
          Datos del alumno
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <dt className="text-gray-500 text-xs uppercase tracking-wider mb-1">Nombre</dt>
            <dd className="text-gray-100 font-medium">Nahuel</dd>
          </div>
          <div>
            <dt className="text-gray-500 text-xs uppercase tracking-wider mb-1">Apellido</dt>
            <dd className="text-gray-100 font-medium">Gauna</dd>
          </div>
          <div>
            <dt className="text-gray-500 text-xs uppercase tracking-wider mb-1">Asignatura</dt>
            <dd className="text-gray-100 font-medium">Diseño Web</dd>
          </div>
          <div>
            <dt className="text-gray-500 text-xs uppercase tracking-wider mb-1">Mail institucional</dt>
            <dd>
              <a
                href="mailto:instituto27bolivar@hotmail.com"
                className="text-yellow-400 hover:underline font-medium"
              >
                instituto27bolivar@hotmail.com
              </a>
            </dd>
          </div>
        </dl>
      </article>

      {/* Descripción de la API */}
      <article className="bg-gray-800 rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-semibold text-yellow-400 mb-4 flex items-center gap-2">
          <span>🎬</span> Sobre la API: The Movie Database (TMDB)
        </h2>

        <p className="text-gray-300 mb-4 leading-relaxed">
          <strong className="text-gray-100">The Movie Database (TMDB)</strong> es una base de datos colaborativa y gratuita
          que contiene información sobre millones de películas, series de televisión y personas del
          mundo del entretenimiento.
        </p>

        <h3 className="text-gray-200 font-semibold mb-3">¿Qué información brinda?</h3>
        <ul className="space-y-2 mb-6">
          {[
            { icon: "🎥", text: "Título, sinopsis y fecha de estreno de cada película" },
            { icon: "⭐", text: "Puntuación y cantidad de votos de la comunidad" },
            { icon: "🏷️", text: "Géneros (acción, comedia, drama, terror, etc.)" },
            { icon: "🖼️", text: "Pósters y fondos en alta resolución" },
            { icon: "📊", text: "Índice de popularidad calculado en tiempo real" },
            { icon: "🎞️", text: "Películas en cartelera actualmente en cines" },
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-gray-300 text-sm">
              <span className="mt-0.5">{item.icon}</span>
              <span>{item.text}</span>
            </li>
          ))}
        </ul>

        <h3 className="text-gray-200 font-semibold mb-3">Endpoints utilizados en esta app</h3>
        <div className="space-y-2">
          {[
            {
              method: "GET",
              path: "/trending/movie/day",
              desc: "Películas en tendencia del día (página de inicio)",
            },
            {
              method: "GET",
              path: "/movie/now_playing",
              desc: "Películas que están actualmente en cartelera",
            },
            {
              method: "GET",
              path: "/movie/upcoming",
              desc: "Películas con próximo estreno en cines",
            },
            {
              method: "GET",
              path: "/search/movie",
              desc: "Búsqueda de películas por nombre con resultados en tiempo real",
            },
            {
              method: "GET",
              path: "/genre/movie/list",
              desc: "Lista de géneros con su ID y nombre",
            },
            {
              method: "GET",
              path: "/tv/popular",
              desc: "Series de televisión más populares del momento",
            },
            {
              method: "GET",
              path: "/genre/tv/list",
              desc: "Lista de géneros de series con su ID y nombre",
            },
            {
              method: "GET",
              path: "/movie/{id}",
              desc: "Detalle completo de una película: tagline, duración, presupuesto, recaudación y país",
            },
            {
              method: "GET",
              path: "/tv/{id}",
              desc: "Detalle completo de una serie: temporadas, episodios, estado de producción y fechas",
            },
          ].map((ep) => (
            <div key={ep.path} className="flex items-start gap-3 bg-gray-900 rounded-lg p-3">
              <span className="bg-green-700 text-green-200 text-xs font-bold px-2 py-0.5 rounded mt-0.5 shrink-0">
                {ep.method}
              </span>
              <div>
                <code className="text-yellow-300 text-sm">{ep.path}</code>
                <p className="text-gray-400 text-xs mt-0.5">{ep.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-gray-500 text-xs mt-6">
          Documentación oficial:{" "}
          <a
            href="https://developer.themoviedb.org/reference/intro/getting-started"
            target="_blank"
            rel="noopener noreferrer"
            className="text-yellow-400 hover:underline"
          >
            developer.themoviedb.org
          </a>
        </p>
      </article>
    </section>
  );
}
