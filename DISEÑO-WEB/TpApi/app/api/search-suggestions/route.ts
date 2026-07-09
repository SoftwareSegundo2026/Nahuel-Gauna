import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json([]);

  const tmdbBase = process.env.TMDB_BASE_URL;
  const tmdbToken = process.env.TMDB_API_TOKEN;
  if (!tmdbBase || !tmdbToken) return NextResponse.json([]);

  const res = await fetch(
    `${tmdbBase}/search/movie?query=${encodeURIComponent(q)}&language=es-AR&page=1&include_adult=false`,
    {
      headers: {
        accept: "application/json",
        Authorization: tmdbToken,
      },
      cache: "no-store",
    }
  );

  if (!res.ok) return NextResponse.json([]);

  const data = await res.json();
  const results = data.results.slice(0, 6).map((m: { id: number; title: string; poster_path: string | null; release_date: string }) => ({
    id: m.id,
    title: m.title,
    poster_path: m.poster_path,
    year: m.release_date?.slice(0, 4) ?? "",
  }));

  return NextResponse.json(results);
}
