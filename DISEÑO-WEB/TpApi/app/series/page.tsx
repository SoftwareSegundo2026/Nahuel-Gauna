import { fetchPopularSeries, fetchTVGenreList } from "@/lib/tmdb";
import SeriesCard from "@/components/SeriesCard";
import Pagination from "@/components/Pagination";

interface SeriesProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function SeriesPage({ searchParams }: SeriesProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const [seriesData, genresData] = await Promise.all([
    fetchPopularSeries(page),
    fetchTVGenreList(),
  ]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-yellow-400 mb-1">Series Populares</h1>
        <p className="text-gray-400 text-sm">
          {seriesData.total_results.toLocaleString("es-AR")} series en tendencia
        </p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {seriesData.results.map((show, i) => (
          <SeriesCard key={show.id} show={show} genres={genresData.genres} priority={i < 5} from="/series" />
        ))}
      </div>

      <Pagination
        currentPage={page}
        totalPages={seriesData.total_pages}
        basePath="/series"
      />
    </section>
  );
}
