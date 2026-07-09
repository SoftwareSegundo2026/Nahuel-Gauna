import { fetchNowPlaying, fetchGenreList } from "@/lib/tmdb";
import MovieCard from "@/components/MovieCard";
import Pagination from "@/components/Pagination";

interface NowPlayingProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function NowPlayingPage({ searchParams }: NowPlayingProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const [moviesData, genresData] = await Promise.all([
    fetchNowPlaying(page),
    fetchGenreList(),
  ]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-yellow-400 mb-1">En Cartelera</h1>
        <p className="text-gray-400 text-sm">
          Películas actualmente en cines · {moviesData.total_results.toLocaleString("es-AR")} resultados
        </p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {moviesData.results.map((movie, i) => (
          <MovieCard key={movie.id} movie={movie} genres={genresData.genres} priority={i < 5} from="/now-playing" />
        ))}
      </div>

      <Pagination
        currentPage={page}
        totalPages={moviesData.total_pages}
        basePath="/now-playing"
      />
    </section>
  );
}
