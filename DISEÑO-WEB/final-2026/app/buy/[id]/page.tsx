import Link from "next/link";
import Image from "next/image";
import { CineClubLogo } from "@/components/CineClubLogo";
import { notFound } from "next/navigation";
import { getMovieDetail } from "@/lib/services/tmdb";
import { availableShowtimes } from "@/lib/services/reservations";
import { BookingFlow } from "@/components/BookingFlow";
import { MobileNav } from "@/components/MobileNav";

export const dynamic = "force-dynamic";

export default async function BuyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const movieId = Number(id);
  if (!Number.isSafeInteger(movieId) || movieId < 1) notFound();
  const [movie, search] = await Promise.all([
    getMovieDetail(movieId),
    searchParams,
  ]);
  if (!movie) notFound();
  const showtimes = await availableShowtimes(movieId);
  const requestedShowtime = Array.isArray(search.showtimeId)
    ? search.showtimeId[0]
    : search.showtimeId;
  const initialShowtimeId = showtimes.some(
    (showtime) => showtime.id === requestedShowtime,
  )
    ? requestedShowtime
    : undefined;
  return (
    <main className="site-shell detail-shell">
      <header className="topbar">
        <CineClubLogo />
        <Link className="back-link" href="/">
          Volver
        </Link>
        <Link className="account-link" href="/tickets">
          Mis entradas
        </Link>
      </header>
      <section className="detail-hero">
        {movie.backdrop_path ? (
          <Image
            className="detail-backdrop"
            src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`}
            alt=""
            width={1280}
            height={720}
          />
        ) : null}
        <div className="detail-poster">
          {movie.poster_path ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={`Póster de ${movie.title}`}
              width={500}
              height={750}
            />
          ) : (
            <div className="poster-fallback">CineClub</div>
          )}
        </div>
        <div className="detail-copy">
          <p className="eyebrow">FUNCIÓN EN CINECLUB · SEDE BOLÍVAR</p>
          <h1>{movie.title}</h1>
          <p className="detail-meta">
            {movie.genres.map((genre) => genre.name).join(" · ")}{" "}
            {movie.runtime
              ? ` · ${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
              : ""}{" "}
            · ★ {movie.vote_average.toFixed(1)}
          </p>
          <p>
            {movie.overview ||
              "Una nueva historia te espera en la pantalla grande."}
          </p>
          <p className="detail-date">
            Estreno: {movie.release_date || "Consultar cartelera"}
          </p>
        </div>
      </section>
      {showtimes.length > 0 ? (
        <BookingFlow
          movieId={movieId}
          showtimes={showtimes}
          initialShowtimeId={initialShowtimeId}
        />
      ) : (
        <div className="notice">
          <strong>No hay funciones disponibles.</strong>
          <p>Volvé a consultar la cartelera más tarde.</p>
        </div>
      )}
      <MobileNav active="catalog" profileHref="/tickets" />
    </main>
  );
}
