import Link from "next/link";
import Image from "next/image";
import { CineClubLogo } from "@/components/CineClubLogo";
import { getMovieTrailer, getNowPlaying } from "@/lib/services/tmdb";
import { availableShowtimes } from "@/lib/services/reservations";
import { paramsSchema } from "@/lib/validation/auth";
import { getSessionUser } from "@/lib/services/session";
import { buildCatalogHref, type CatalogState } from "@/lib/utils/catalog-url";
import { cinemaDateKey, formatCinemaTime } from "@/lib/utils/cinema-time";
import { MobileNav } from "@/components/MobileNav";

export const revalidate = 1800;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const parsed = paramsSchema.safeParse({ page: raw.page, q: raw.q });
  const page = parsed.success ? parsed.data.page : 1;
  const query = parsed.success ? parsed.data.q : undefined;
  const genreParam = Array.isArray(raw.genre) ? raw.genre[0] : raw.genre;
  const genre =
    genreParam && /^\d+$/.test(genreParam) && Number(genreParam) > 0
      ? Number(genreParam)
      : undefined;
  const upcoming = raw.list === "upcoming";
  const catalogState: CatalogState = { page, query, genre, upcoming };
  const [result, upcomingResult, user] = await Promise.all([
    getNowPlaying(page, query, genre, upcoming),
    !upcoming && !query && !genre
      ? getNowPlaying(1, undefined, undefined, true)
      : Promise.resolve(null),
    getSessionUser(),
  ]);
  const featured = result.ok ? result.data.results[0] : undefined;
  const isTodayCatalog = page === 1 && !upcoming && !query && !genre;
  const [showtimes, trailerUrl] = await Promise.all([
    featured && isTodayCatalog ? availableShowtimes(featured.id) : [],
    featured ? getMovieTrailer(featured.id) : null,
  ]);
  const now = new Date();
  const todayKey = cinemaDateKey(now);
  const todayShowtimes = showtimes.filter(
    (showtime) =>
      new Date(showtime.starts_at).getTime() > now.getTime() &&
      cinemaDateKey(new Date(showtime.starts_at)) === todayKey,
  );

  return (
    <main className="site-shell">
      <header className="topbar">
        <CineClubLogo />
        <div className="venue">
          <span className="venue-pin" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              focusable="false"
            >
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
          </span>
          <span>
            Sede Bolívar <small className="venue-detail">· Sala 1</small>
          </span>
        </div>
        <nav className="main-nav" aria-label="Navegación principal">
          <Link
            className={!upcoming ? "active" : ""}
            href={buildCatalogHref(catalogState, {
              page: 1,
              upcoming: false,
            })}
          >
            Cartelera
          </Link>
          <Link
            className={upcoming ? "active" : ""}
            href={buildCatalogHref(catalogState, {
              page: 1,
              upcoming: true,
            })}
          >
            Próximos estrenos
          </Link>
          <Link href="/tickets">Mis entradas</Link>
        </nav>
        <Link className="account-link" href={user ? "/tickets" : "/login"}>
          <span className="account-name">
            {user ? user.email.split("@")[0] : "Ingresar"}
          </span>{" "}
          <span className="account-profile-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              focusable="false"
            >
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>
          </span>
        </Link>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        {featured?.backdrop_path && (
          <Image
            className="hero-backdrop"
            src={`https://image.tmdb.org/t/p/w1280${featured.backdrop_path}`}
            alt=""
            fill
            priority
            sizes="(max-width: 720px) 100vw, 1320px"
          />
        )}
        <div className="hero-poster-wrap">
          <div className="hero-art">
            {featured?.poster_path ? (
              <Image
                src={`https://image.tmdb.org/t/p/w500${featured.poster_path}`}
                alt={`Póster de ${featured.title}`}
                width={500}
                height={750}
                priority
              />
            ) : (
              <div className="film-mark">
                CINECLUB
                <br />
                <span>UNA SALA PARA TODOS</span>
              </div>
            )}
            {featured && (
              <span className="hero-rating">
                <span aria-hidden="true">★</span>{" "}
                {featured.vote_average.toFixed(1)}
              </span>
            )}
          </div>
          <span className="poster-caption">
            {featured?.genre_names.slice(0, 2).join(" · ") ||
              "Cine en CineClub"}
          </span>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">
            ✦ {upcoming ? "PRÓXIMOS ESTRENOS" : "EN CARTELERA"} · TMDB
          </p>
          <h1 id="hero-title">
            {featured?.title ?? "Historias que se viven en pantalla."}
          </h1>
          {featured && (
            <p className="hero-meta">
              {featured.genre_names.slice(0, 3).join(" · ") || "En cartelera"}
              {featured.release_date
                ? `  ·  ${featured.release_date.slice(0, 4)}`
                : ""}
              <span aria-hidden="true"> · </span>
              <span className="hero-meta-rating">
                ★ {featured.vote_average.toFixed(1)} / 10
              </span>
            </p>
          )}
          <p className="hero-overview">
            {featured?.overview ||
              "Descubrí la cartelera, elegí una película y reservá tus butacas favoritas."}
          </p>
          {isTodayCatalog && featured && (
            <div
              className="hero-showtimes"
              aria-labelledby="hero-showtimes-title"
            >
              <p className="hero-showtimes-title" id="hero-showtimes-title">
                Elegí tu función para hoy
              </p>
              {todayShowtimes.length > 0 ? (
                <div className="hero-showtime-list">
                  {todayShowtimes.map((showtime) => (
                    <Link
                      className="hero-showtime"
                      href={`/buy/${featured.id}?showtimeId=${encodeURIComponent(showtime.id)}`}
                      key={showtime.id}
                    >
                      {formatCinemaTime(new Date(showtime.starts_at))}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="hero-showtimes-empty">
                  No quedan funciones disponibles para hoy.
                </p>
              )}
            </div>
          )}
          <div className="hero-actions">
            {featured ? (
              <Link
                className="button button-primary"
                href={`/buy/${featured.id}`}
              >
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 1 0-4V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2Z" />
                  <path d="M13 4v2m0 4v2m0 4v4" />
                </svg>
                Comprar entradas
              </Link>
            ) : (
              <a className="button button-primary" href="#cartelera">
                Explorar cartelera
              </a>
            )}
            {trailerUrl && (
              <a
                className="button button-secondary hero-trailer"
                href={trailerUrl}
                target="_blank"
                rel="noreferrer"
              >
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M7 4.5a1 1 0 0 1 1.52-.85l11 6.5a1 1 0 0 1 0 1.7l-11 6.5A1 1 0 0 1 7 17.5z" />
                </svg>
                Ver tráiler
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="filters" aria-label="Filtros de cartelera">
        <p className="filter-label">EXPLORÁ POR GÉNERO</p>
        <div className="genre-list">
          <Link
            className={`chip ${!genre ? "selected" : ""}`}
            href={buildCatalogHref(catalogState, { page: 1, genre: null })}
          >
            Todas
          </Link>
          <Link
            className={`chip ${genre === 18 ? "selected" : ""}`}
            href={buildCatalogHref(catalogState, { page: 1, genre: 18 })}
          >
            Drama
          </Link>
          <Link
            className={`chip ${genre === 28 ? "selected" : ""}`}
            href={buildCatalogHref(catalogState, { page: 1, genre: 28 })}
          >
            Acción
          </Link>
          <Link
            className={`chip ${genre === 16 ? "selected" : ""}`}
            href={buildCatalogHref(catalogState, { page: 1, genre: 16 })}
          >
            Animación
          </Link>
          <Link
            className={`chip ${genre === 27 ? "selected" : ""}`}
            href={buildCatalogHref(catalogState, { page: 1, genre: 27 })}
          >
            Terror
          </Link>
        </div>
        <form action="/" className="search-form" role="search">
          {genre && <input type="hidden" name="genre" value={genre} />}
          {upcoming && <input type="hidden" name="list" value="upcoming" />}
          <label className="sr-only" htmlFor="movie-search">
            Buscar películas
          </label>
          <input
            id="movie-search"
            name="q"
            placeholder="Buscar película"
            defaultValue={query ?? ""}
          />
          <button aria-label="Buscar">⌕</button>
        </form>
      </section>

      <section
        className={`section catalog-section ${upcoming ? "upcoming-page" : ""}`}
        id="cartelera"
        aria-labelledby="movies-heading"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {upcoming ? "MUY PRONTO EN SALA" : "EN PANTALLA GRANDE"}
            </p>
            <h2 id="movies-heading">
              {upcoming ? "Próximos estrenos" : "Cartelera"}
            </h2>
          </div>
          <span className="count">
            {result.ok ? `${result.data.total_results} películas` : "CineClub"}
          </span>
        </div>
        {!result.ok ? (
          <div className="notice error-state">
            <strong>No pudimos cargar la cartelera.</strong>
            <p>{result.message}</p>
            <p>
              Revisá la configuración de TMDB en el archivo de entorno e intentá
              nuevamente.
            </p>
          </div>
        ) : result.data.results.length === 0 ? (
          <div className="notice">
            <strong>No hay películas para mostrar.</strong>
            <p>Probá con otra búsqueda más tarde.</p>
          </div>
        ) : (
          <div className="movie-grid">
            {result.data.results.slice(0, 12).map((movie) => (
              <article className="movie-card" key={movie.id}>
                <Link
                  className="poster-link"
                  href={`/buy/${movie.id}`}
                  aria-label={`Elegir función para ${movie.title}`}
                >
                  {movie.poster_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      alt={`Póster de ${movie.title}`}
                      width={500}
                      height={750}
                      loading="lazy"
                    />
                  ) : (
                    <div className="poster-fallback">CineClub</div>
                  )}
                  <span className="rating">
                    ★ {movie.vote_average.toFixed(1)}
                  </span>
                </Link>
                <div className="movie-info">
                  <h3>{movie.title}</h3>
                  <p>
                    {movie.release_date?.slice(0, 4) || "Estreno"} ·{" "}
                    {movie.genre_names.join(" · ") || "Cine"}
                  </p>
                  <Link className="showtime-link" href={`/buy/${movie.id}`}>
                    Elegir función
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        {result.ok && result.data.total_pages > 1 && (
          <nav className="pagination" aria-label="Paginación">
            <Link
              aria-disabled={page <= 1}
              className={page <= 1 ? "disabled" : ""}
              href={buildCatalogHref(catalogState, { page: page - 1 })}
            >
              Anterior
            </Link>
            <span>
              Página {page} de {result.data.total_pages}
            </span>
            <Link
              aria-disabled={page >= result.data.total_pages}
              className={page >= result.data.total_pages ? "disabled" : ""}
              href={buildCatalogHref(catalogState, { page: page + 1 })}
            >
              Siguiente
            </Link>
          </nav>
        )}
      </section>

      {!upcoming && !query && !genre && upcomingResult?.ok && (
        <section
          className="upcoming-section"
          aria-labelledby="upcoming-heading"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">MUY PRONTO EN SALA</p>
              <h2 id="upcoming-heading">Próximos estrenos</h2>
            </div>
            <Link
              className="upcoming-more"
              href={buildCatalogHref(catalogState, {
                page: 1,
                upcoming: true,
              })}
            >
              Ver todos
            </Link>
          </div>
          <div className="upcoming-track">
            {upcomingResult.data.results.slice(0, 6).map((movie) => (
              <Link
                className="upcoming-card"
                href={buildCatalogHref(catalogState, {
                  page: 1,
                  upcoming: true,
                })}
                key={movie.id}
              >
                <div className="upcoming-poster">
                  {movie.poster_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      alt={`Póster de ${movie.title}`}
                      width={500}
                      height={750}
                      loading="lazy"
                    />
                  ) : (
                    <span className="poster-fallback">CineClub</span>
                  )}
                </div>
                <div className="upcoming-info">
                  <p className="upcoming-date">
                    {movie.release_date
                      ? new Intl.DateTimeFormat("es-AR", {
                          day: "numeric",
                          month: "short",
                          timeZone: "UTC",
                        }).format(new Date(`${movie.release_date}T12:00:00Z`))
                      : "Próximamente"}
                  </p>
                  <h3>{movie.title}</h3>
                  <p className="upcoming-genres">
                    {movie.genre_names.slice(0, 2).join(" · ") || "Estreno"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="club-banner">
        <span className="club-icon" aria-hidden="true">
          ▥
        </span>
        <div>
          <p className="eyebrow">EXPERIENCIA CINECLUB</p>
          <h2>Una buena película merece una gran sala.</h2>
          <p>Encontrá tu próxima historia y vivila con nosotros.</p>
        </div>
        <Link className="button button-secondary" href="/register">
          Sumarme al club
        </Link>
      </section>
      <footer className="footer">
        <CineClubLogo />
        <p>Sede Bolívar · Sala 1 · Una sala para encontrarnos.</p>
        <small>Diseño Web · ISFDyT N° 27 · 2026</small>
      </footer>
      <MobileNav
        active={upcoming ? "upcoming" : "catalog"}
        profileHref={user ? "/tickets" : "/login"}
        upcomingHref={buildCatalogHref(catalogState, {
          page: 1,
          upcoming: true,
        })}
      />
    </main>
  );
}
