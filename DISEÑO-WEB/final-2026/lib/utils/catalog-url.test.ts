import { describe, expect, it } from "vitest";
import { buildCatalogHref, type CatalogState } from "@/lib/utils/catalog-url";

const current: CatalogState = {
  page: 4,
  query: "ciencia ficción",
  genre: 878,
  upcoming: true,
};

describe("URLs de cartelera", () => {
  it("conserva filtros y búsqueda al cambiar página", () => {
    expect(buildCatalogHref(current, { page: 5 })).toBe(
      "/?page=5&q=ciencia+ficci%C3%B3n&genre=878&list=upcoming",
    );
  });

  it("reinicia página y conserva búsqueda y lista al cambiar género", () => {
    expect(buildCatalogHref(current, { page: 1, genre: 28 })).toBe(
      "/?q=ciencia+ficci%C3%B3n&genre=28&list=upcoming",
    );
  });

  it("limpia el género sin perder búsqueda o lista", () => {
    expect(buildCatalogHref(current, { page: 1, genre: null })).toBe(
      "/?q=ciencia+ficci%C3%B3n&list=upcoming",
    );
  });

  it("omite valores por defecto y permite regresar a cartelera", () => {
    expect(
      buildCatalogHref(current, {
        page: 1,
        genre: null,
        upcoming: false,
      }),
    ).toBe("/?q=ciencia+ficci%C3%B3n");
  });
});
