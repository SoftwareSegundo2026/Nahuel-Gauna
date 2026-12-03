import { z } from "zod";

export const movieSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  overview: z.string(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable().optional(),
  release_date: z.string().optional(),
  vote_average: z.number().min(0).max(10),
  genre_ids: z.array(z.number().int()).default([]),
});

export const moviesResponseSchema = z.object({
  page: z.number().int().positive(),
  results: z.array(movieSchema),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
});

export const movieVideosResponseSchema = z.object({
  id: z.number().int().positive(),
  results: z.array(
    z.object({
      key: z.string().min(1),
      name: z.string(),
      site: z.string(),
      type: z.string(),
      official: z.boolean().default(false),
      iso_639_1: z.string().optional(),
    }),
  ),
});

export type TmdbMovie = z.infer<typeof movieSchema> & { genre_names: string[] };
export type TmdbMovieVideo = z.infer<
  typeof movieVideosResponseSchema
>["results"][number];
