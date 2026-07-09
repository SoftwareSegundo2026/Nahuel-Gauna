import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
}

export default function Pagination({ currentPage, totalPages, basePath }: PaginationProps) {
  const capped = Math.min(totalPages, 500); // TMDB caps at 500
  const prev = currentPage - 1;
  const next = currentPage + 1;

  const sep = basePath.includes("?") ? "&" : "?";
  const pageUrl = (p: number) => `${basePath}${sep}page=${p}`;

  return (
    <nav aria-label="Paginación" className="flex items-center justify-center gap-2 py-8">
      <Link
        href={pageUrl(prev)}
        aria-disabled={currentPage <= 1}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
          currentPage <= 1
            ? "pointer-events-none bg-gray-800 text-gray-600"
            : "bg-gray-800 text-gray-200 hover:bg-yellow-400 hover:text-gray-950"
        }`}
      >
        ← Anterior
      </Link>

      <span className="px-4 py-2 bg-yellow-400 text-gray-950 rounded-lg text-sm font-bold min-w-[80px] text-center">
        {currentPage} / {capped}
      </span>

      <Link
        href={pageUrl(next)}
        aria-disabled={currentPage >= capped}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
          currentPage >= capped
            ? "pointer-events-none bg-gray-800 text-gray-600"
            : "bg-gray-800 text-gray-200 hover:bg-yellow-400 hover:text-gray-950"
        }`}
      >
        Siguiente →
      </Link>
    </nav>
  );
}
