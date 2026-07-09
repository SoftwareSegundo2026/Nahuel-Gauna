import { MoviesResponse, GenresResponse, TVShowsResponse, TVGenresResponse, MovieDetail, SeriesDetail } from "@/types/tmdb";

const BASE_URL = process.env.TMDB_BASE_URL;
const TOKEN = process.env.TMDB_API_TOKEN;

if (!BASE_URL) throw new Error("Missing environment variable: TMDB_BASE_URL");
if (!TOKEN) throw new Error("Missing environment variable: TMDB_API_TOKEN");

const headers = {
  accept: "application/json",
  Authorization: TOKEN,
};

export async function fetchPopularMovies(page: number = 1): Promise<MoviesResponse> {
  const res = await fetch(
    `${BASE_URL}/movie/popular?language=es-AR&page=${page}`,
    { headers, next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`TMDB popular movies error: ${res.status}`);
  return res.json();
}

export async function fetchTrending(page: number = 1): Promise<MoviesResponse> {
  const res = await fetch(
    `${BASE_URL}/trending/movie/day?language=es-AR&page=${page}`,
    { headers, next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`TMDB trending error: ${res.status}`);
  return res.json();
}

export async function fetchNowPlaying(page: number = 1): Promise<MoviesResponse> {
  const res = await fetch(
    `${BASE_URL}/movie/now_playing?language=es-AR&page=${page}`,
    { headers, next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`TMDB now playing error: ${res.status}`);
  return res.json();
}

export async function fetchUpcoming(page: number = 1): Promise<MoviesResponse> {
  const res = await fetch(
    `${BASE_URL}/movie/upcoming?language=es-AR&page=${page}`,
    { headers, next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`TMDB upcoming error: ${res.status}`);
  return res.json();
}

export async function fetchSearchMovies(query: string, page: number = 1): Promise<MoviesResponse> {
  const encoded = encodeURIComponent(query);
  const res = await fetch(
    `${BASE_URL}/search/movie?query=${encoded}&language=es-AR&page=${page}&include_adult=false`,
    { headers, cache: "no-store" }
  );
  if (!res.ok) throw new Error(`TMDB search error: ${res.status}`);
  return res.json();
}

export async function fetchGenreList(): Promise<GenresResponse> {
  const res = await fetch(
    `${BASE_URL}/genre/movie/list?language=es-AR`,
    { headers, next: { revalidate: 86400 } }
  );
  if (!res.ok) throw new Error(`TMDB genres error: ${res.status}`);
  return res.json();
}

export async function fetchPopularSeries(page: number = 1): Promise<TVShowsResponse> {
  const res = await fetch(
    `${BASE_URL}/tv/popular?language=es-AR&page=${page}`,
    { headers, next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`TMDB popular series error: ${res.status}`);
  return res.json();
}

export async function fetchTVGenreList(): Promise<TVGenresResponse> {
  const res = await fetch(
    `${BASE_URL}/genre/tv/list?language=es-AR`,
    { headers, next: { revalidate: 86400 } }
  );
  if (!res.ok) throw new Error(`TMDB TV genres error: ${res.status}`);
  return res.json();
}

export async function fetchMovieDetail(id: number): Promise<MovieDetail> {
  const res = await fetch(
    `${BASE_URL}/movie/${id}?language=es-AR`,
    { headers, next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`TMDB movie detail error: ${res.status}`);
  return res.json();
}

export async function fetchSeriesDetail(id: number): Promise<SeriesDetail> {
  const res = await fetch(
    `${BASE_URL}/tv/${id}?language=es-AR`,
    { headers, next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`TMDB series detail error: ${res.status}`);
  return res.json();
}
