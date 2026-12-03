import { afterEach, describe, expect, it, vi } from "vitest";
import { getMovieTrailer } from "@/lib/services/tmdb";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("tráiler de TMDB", () => {
  it("elige primero un tráiler oficial en español y construye un enlace seguro", async () => {
    vi.stubEnv("TMDB_BASE_URL", "https://api.example.test/3");
    vi.stubEnv("TMDB_API_TOKEN", "test-token");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 42,
          results: [
            {
              key: "AbCdEfGhI12",
              name: "Tráiler oficial",
              site: "YouTube",
              type: "Trailer",
              official: true,
              iso_639_1: "es",
            },
            {
              key: "xYzAbCdEfG1",
              name: "Otro tráiler",
              site: "YouTube",
              type: "Trailer",
              official: false,
              iso_639_1: "en",
            },
          ],
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(getMovieTrailer(42)).resolves.toBe(
      "https://www.youtube.com/watch?v=AbCdEfGhI12",
    );
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("oculta el tráiler cuando no hay un video YouTube válido", async () => {
    vi.stubEnv("TMDB_BASE_URL", "https://api.example.test/3");
    vi.stubEnv("TMDB_API_TOKEN", "test-token");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            id: 42,
            results: [
              {
                key: "short",
                name: "Video",
                site: "YouTube",
                type: "Trailer",
                official: true,
              },
              {
                key: "AbCdEfGhI12",
                name: "Clip",
                site: "YouTube",
                type: "Clip",
                official: true,
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    await expect(getMovieTrailer(42)).resolves.toBeNull();
  });

  it("degrada a null ante errores o configuración ausente", async () => {
    vi.stubEnv("TMDB_BASE_URL", "");
    vi.stubEnv("TMDB_API_TOKEN", "");
    await expect(getMovieTrailer(42)).resolves.toBeNull();
    await expect(getMovieTrailer(0)).resolves.toBeNull();
  });
});
