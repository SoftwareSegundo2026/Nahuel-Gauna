import Image from "next/image";
import Link from "next/link";
import { Movie, Genre } from "@/types/tmdb";

interface MovieCardProps {
  movie: Movie;
  genres: Genre[];
  priority?: boolean;
  from?: string;
}

function StarRating({ score }: { score: number }) {
  const color =
    score >= 7 ? "text-green-400" : score >= 5 ? "text-yellow-400" : "text-red-400";
  return (
    <span className={`font-bold text-sm ${color}`}>
      ★ {score.toFixed(1)}
      <span className="text-gray-500 font-normal text-xs ml-1">/ 10</span>
    </span>
  );
}

export default function MovieCard({ movie, genres, priority = false, from }: MovieCardProps) {
  const IMAGE_BASE = process.env.NEXT_PUBLIC_TMDB_IMAGE_BASE_URL ?? "https://image.tmdb.org/t/p/w500";
  const movieGenres = genres.filter((g) => movie.genre_ids.includes(g.id)).slice(0, 3);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";

  return (
    <Link href={`/movie/${movie.id}${from ? `?from=${encodeURIComponent(from)}` : ""}`} className="block h-full">
    <article className="bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-yellow-400/10 hover:scale-[1.02] transition-all duration-200 flex flex-col h-full">
      <div className="relative aspect-[2/3] w-full bg-gray-700">
        {movie.poster_path ? (
          <Image
            src={`${IMAGE_BASE}${movie.poster_path}`}
            alt={`Poster de ${movie.title}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover"
            priority={priority}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-4xl">
            🎬
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <h2 className="font-semibold text-gray-100 text-sm leading-tight line-clamp-2">
          {movie.title}
        </h2>

        <div className="flex items-center justify-between">
          <StarRating score={movie.vote_average} />
          <span className="text-gray-500 text-xs">{year}</span>
        </div>

        {movieGenres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {movieGenres.map((g) => (
              <span
                key={g.id}
                className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full"
              >
                {g.name}
              </span>
            ))}
          </div>
        )}

        <p className="text-gray-400 text-xs line-clamp-3 mt-auto pt-2 leading-relaxed">
          {movie.overview || "Sin descripción disponible."}
        </p>
      </div>
    </article>
    </Link>
  );
}
