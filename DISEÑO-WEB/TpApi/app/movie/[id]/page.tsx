import Image from "next/image";
import Link from "next/link";
import { fetchMovieDetail } from "@/lib/tmdb";

interface MoviePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}

function formatRuntime(minutes: number | null): string {
  if (!minutes) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}min` : `${m}min`;
}

function formatCurrency(amount: number): string {
  if (!amount) return "—";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function MoviePage({ params, searchParams }: MoviePageProps) {
  const [{ id }, { from }] = await Promise.all([params, searchParams]);
  const movie = await fetchMovieDetail(Number(id));

  const backHref = from ? decodeURIComponent(from) : "/";

  const IMAGE_BASE = process.env.NEXT_PUBLIC_TMDB_IMAGE_BASE_URL ?? "https://image.tmdb.org/t/p/w500";
  const BACKDROP_BASE = process.env.NEXT_PUBLIC_TMDB_BACKDROP_BASE_URL ?? "https://image.tmdb.org/t/p/original";
  const year = movie.release_date?.slice(0, 4) ?? "—";

  const scoreColor =
    movie.vote_average >= 7
      ? "text-green-400"
      : movie.vote_average >= 5
      ? "text-yellow-400"
      : "text-red-400";

  return (
    <div className="min-h-screen">
      {/* Hero con backdrop */}
      <div className="relative w-full min-h-[420px] flex items-end">
        {movie.backdrop_path ? (
          <Image
            src={`${BACKDROP_BASE}${movie.backdrop_path}`}
            alt={movie.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-gray-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex gap-8 items-end w-full">
          {/* Poster */}
          {movie.poster_path && (
            <div className="hidden sm:block shrink-0 w-36 rounded-xl overflow-hidden shadow-2xl ring-2 ring-white/10">
              <Image
                src={`${IMAGE_BASE}${movie.poster_path}`}
                alt={`Poster de ${movie.title}`}
                width={144}
                height={216}
                className="w-full h-auto"
              />
            </div>
          )}

          {/* Info */}
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              {movie.title}
            </h1>
            {movie.tagline && (
              <p className="text-yellow-400 italic text-sm">{movie.tagline}</p>
            )}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className={`font-bold ${scoreColor}`}>
                ★ {movie.vote_average.toFixed(1)}
                <span className="text-gray-400 font-normal text-xs ml-1">
                  ({movie.vote_count.toLocaleString("es-AR")} votos)
                </span>
              </span>
              <span className="text-gray-300">{year}</span>
              <span className="text-gray-300">{formatRuntime(movie.runtime)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {movie.genres.map((g) => (
                <span
                  key={g.id}
                  className="bg-yellow-400/20 text-yellow-300 text-xs px-2 py-0.5 rounded-full"
                >
                  {g.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Sinopsis */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-yellow-400 mb-3">Sinopsis</h2>
            <p className="text-gray-300 leading-relaxed">
              {movie.overview || "Sin descripción disponible."}
            </p>
          </div>
        </div>

        {/* Detalles */}
        <aside className="bg-gray-800 rounded-xl p-6 space-y-4 self-start">
          {[
            { label: "Estado", value: movie.status || "—" },
            {
              label: "Estreno",
              value: movie.release_date
                ? new Date(movie.release_date + "T00:00:00").toLocaleDateString("es-AR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "—",
            },
            { label: "Duración", value: formatRuntime(movie.runtime) },
            { label: "Presupuesto", value: formatCurrency(movie.budget) },
            { label: "Recaudación", value: formatCurrency(movie.revenue) },
            {
              label: "País",
              value:
                movie.production_countries.map((c) => c.name).join(", ") || "—",
            },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">
                {label}
              </dt>
              <dd className="text-gray-100 text-sm">{value}</dd>
            </div>
          ))}
        </aside>
      </section>

      {/* Volver */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <Link href={backHref} className="text-yellow-400 hover:text-yellow-300 text-sm transition-colors">
          ← Volver
        </Link>
      </div>
    </div>
  );
}
