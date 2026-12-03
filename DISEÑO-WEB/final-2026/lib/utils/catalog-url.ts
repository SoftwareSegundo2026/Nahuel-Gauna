export type CatalogState = {
  page: number;
  query?: string;
  genre?: number;
  upcoming: boolean;
};

export type CatalogPatch = Partial<{
  page: number;
  query: string | null;
  genre: number | null;
  upcoming: boolean;
}>;

export function buildCatalogHref(
  current: CatalogState,
  patch: CatalogPatch = {},
): string {
  const next = { ...current, ...patch };
  const params = new URLSearchParams();
  if (next.page > 1) params.set("page", String(next.page));
  if (next.query?.trim()) params.set("q", next.query.trim());
  if (next.genre) params.set("genre", String(next.genre));
  if (next.upcoming) params.set("list", "upcoming");
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
