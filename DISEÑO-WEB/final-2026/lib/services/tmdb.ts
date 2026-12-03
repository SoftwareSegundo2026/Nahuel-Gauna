import "server-only";
import {
  movieVideosResponseSchema,
  moviesResponseSchema,
  type TmdbMovie,
  type TmdbMovieVideo,
} from "@/lib/validation/tmdb";
import { z } from "zod";

const GENRES: Record<number, string> = {
  12: "Aventura",
  14: "Fantasía",
  16: "Animación",
  18: "Drama",
  27: "Terror",
  28: "Acción",
  35: "Comedia",
  36: "Historia",
  53: "Suspenso",
  80: "Crimen",
  878: "Ciencia ficción",
  10749: "Romance",
  10751: "Familia",
  9648: "Misterio",
};

export type TmdbResult =
  | {
      ok: true;
      data: {
        results: TmdbMovie[];
        page: number;
        total_pages: number;
        total_results: number;
      };
    }
  | { ok: false; message: string };

export async function getNowPlaying(
  page = 1,
  query?: string,
  genre?: number,
  upcoming = false,
): Promise<TmdbResult> {
  const parsedPage =
    Number.isInteger(page) && page > 0 ? Math.min(page, 500) : 1;
  const baseUrl = process.env.TMDB_BASE_URL;
  const token = process.env.TMDB_API_TOKEN;
  if (!baseUrl || !token)
    return {
      ok: false,
      message: "Falta configurar el acceso al catálogo de películas.",
    };

  try {
    const path = query?.trim()
      ? "search/movie"
      : genre
        ? "discover/movie"
        : upcoming
          ? "movie/upcoming"
          : "movie/now_playing";
    const url = new URL(`${baseUrl.replace(/\/$/, "")}/${path}`);
    url.searchParams.set("language", "es-AR");
    url.searchParams.set("page", String(parsedPage));
    if (query?.trim()) {
      url.searchParams.set("query", query.trim().slice(0, 100));
      url.searchParams.set("include_adult", "false");
    }
    if (genre) url.searchParams.set("with_genres", String(genre));
    const response = await fetch(url, {
      headers: { accept: "application/json", Authorization: token },
      next: { revalidate: query?.trim() ? 0 : 1800 },
    });
    if (!response.ok)
      return {
        ok: false,
        message: "El catálogo no respondió correctamente. Intentá nuevamente.",
      };
    const parsed = moviesResponseSchema.safeParse(await response.json());
    if (!parsed.success)
      return {
        ok: false,
        message: "Recibimos una respuesta inesperada del catálogo.",
      };
    return {
      ok: true,
      data: {
        ...parsed.data,
        results: parsed.data.results.map((movie) => ({
          ...movie,
          genre_names: movie.genre_ids
            .map((id) => GENRES[id])
            .filter((genre): genre is string => Boolean(genre)),
        })),
      },
    };
  } catch {
    return {
      ok: false,
      message: "No se pudo conectar con el catálogo de películas.",
    };
  }
}

const movieDetailSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  overview: z.string(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  release_date: z.string().optional(),
  vote_average: z.number().min(0).max(10),
  runtime: z.number().int().nonnegative().nullable().optional(),
  genres: z
    .array(z.object({ id: z.number().int(), name: z.string() }))
    .default([]),
});

export type TmdbMovieDetail = z.infer<typeof movieDetailSchema>;

export async function getMovieDetail(
  id: number,
): Promise<TmdbMovieDetail | null> {
  if (!Number.isInteger(id) || id < 1) return null;
  const baseUrl = process.env.TMDB_BASE_URL;
  const token = process.env.TMDB_API_TOKEN;
  if (!baseUrl || !token) return null;
  try {
    const url = new URL(`${baseUrl.replace(/\/$/, "")}/movie/${id}`);
    url.searchParams.set("language", "es-AR");
    const response = await fetch(url, {
      headers: { accept: "application/json", Authorization: token },
      next: { revalidate: 1800 },
    });
    if (!response.ok) return null;
    const parsed = movieDetailSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function getMovieTrailer(movieId: number): Promise<string | null> {
  if (!Number.isSafeInteger(movieId) || movieId < 1) return null;
  const baseUrl = process.env.TMDB_BASE_URL;
  const token = process.env.TMDB_API_TOKEN;
  if (!baseUrl || !token) return null;

  try {
    const url = new URL(
      `${baseUrl.replace(/\/$/, "")}/movie/${movieId}/videos`,
    );
    url.searchParams.set("language", "es-AR");
    const response = await fetch(url, {
      headers: { accept: "application/json", Authorization: token },
      next: { revalidate: 1800 },
    });
    if (!response.ok) return null;

    const parsed = movieVideosResponseSchema.safeParse(await response.json());
    if (!parsed.success) return null;

    const trailer = parsed.data.results
      .filter(
        (video) =>
          video.site === "YouTube" &&
          video.type === "Trailer" &&
          /^[\w-]{11}$/.test(video.key),
      )
      .sort((left, right) => trailerScore(right) - trailerScore(left))[0];
    return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
  } catch {
    return null;
  }
}

function trailerScore(video: TmdbMovieVideo): number {
  const language = video.iso_639_1?.toLowerCase();
  return (
    (video.official ? 100 : 0) +
    (language === "es" ? 20 : language === "en" ? 10 : 0)
  );
}
