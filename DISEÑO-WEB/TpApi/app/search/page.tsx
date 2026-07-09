import { fetchSearchMovies, fetchGenreList } from "@/lib/tmdb";
import MovieCard from "@/components/MovieCard";
import Pagination from "@/components/Pagination";

interface SearchProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchProps) {
  const { q, page: pageParam } = await searchParams;
  const query = q?.trim() ?? "";
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  if (!query) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <p className="text-gray-500 text-lg">Ingresá un término de búsqueda.</p>
      </section>
    );
  }

  const [moviesData, genresData] = await Promise.all([
    fetchSearchMovies(query, page),
    fetchGenreList(),
  ]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-yellow-400 mb-1">
          Resultados para <span className="text-gray-100">&ldquo;{query}&rdquo;</span>
        </h1>
        <p className="text-gray-400 text-sm">
          {moviesData.total_results.toLocaleString("es-AR")} películas encontradas
        </p>
      </header>

      {moviesData.results.length === 0 ? (
        <p className="text-gray-500 text-center py-16">
          No se encontraron películas para &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {moviesData.results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} genres={genresData.genres} from={`/search?q=${encodeURIComponent(query)}`} />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={moviesData.total_pages}
            basePath={`/search?q=${encodeURIComponent(query)}`}
          />
        </>
      )}
    </section>
  );
}
