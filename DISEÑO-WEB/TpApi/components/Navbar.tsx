"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const mainLinks = [
  { href: "/series", label: "Series" },
  { href: "/comments", label: "Comentarios" },
  { href: "/about", label: "Sobre mí" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setSearchOpen(false);
    setQuery("");
  }, [pathname]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setQuery("");
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-50 bg-gray-950 border-b border-gray-800 shadow-lg">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 gap-4">
        <Link href="/" className="flex items-center gap-2 text-yellow-400 font-bold text-xl tracking-tight shrink-0">
          <img src="/logo.png" alt="CinemaNG" className="h-30 w-auto mt-2" />
        </Link>

        <div className="flex-1" />

        <ul className="flex items-center gap-1 sm:gap-2">
          {/* Inicio */}
          <li>
            <Link
              href="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                pathname === "/"
                  ? "bg-yellow-400 text-gray-950"
                  : "text-gray-300 hover:text-yellow-400 hover:bg-gray-800"
              }`}
            >
              Inicio
            </Link>
          </li>

          {/* Películas con dropdown */}
          <li className="relative">
            <button
              onClick={() => setDropdownOpen((o) => !o)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
              className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                pathname === "/now-playing" || pathname === "/upcoming"
                  ? "bg-yellow-400 text-gray-950"
                  : "text-gray-300 hover:text-yellow-400 hover:bg-gray-800"
              }`}
            >
              Películas
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {dropdownOpen && (
              <ul className="absolute top-full left-0 mt-1 w-52 bg-gray-900 border border-gray-700 rounded-lg shadow-xl py-1 z-50">
                <li>
                  <Link
                    href="/now-playing"
                    className={`block px-4 py-2 text-sm transition-colors duration-150 ${
                      pathname === "/now-playing"
                        ? "text-yellow-400 bg-gray-800"
                        : "text-gray-300 hover:text-yellow-400 hover:bg-gray-800"
                    }`}
                  >
                    En Cartelera
                  </Link>
                </li>
                <li>
                  <Link
                    href="/upcoming"
                    className={`block px-4 py-2 text-sm transition-colors duration-150 ${
                      pathname === "/upcoming"
                        ? "text-yellow-400 bg-gray-800"
                        : "text-gray-300 hover:text-yellow-400 hover:bg-gray-800"
                    }`}
                  >
                    Próximos Estrenos
                  </Link>
                </li>
              </ul>
            )}
          </li>

          {/* Resto de links */}
          {mainLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                  pathname === link.href
                    ? "bg-yellow-400 text-gray-950"
                    : "text-gray-300 hover:text-yellow-400 hover:bg-gray-800"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Lupa */}
        <button
          onClick={() => setSearchOpen((o) => !o)}
          aria-label="Buscar"
          className={`transition-colors p-2 ${
            searchOpen ? "text-yellow-300" : "text-yellow-400 hover:text-yellow-300"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
        </button>
      </nav>

      {/* Buscador desplegable, alineado a la izquierda */}
      {searchOpen && (
        <div className="bg-gray-950 border-t border-gray-800">
          <form onSubmit={handleSearch} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar película..."
              className="w-96 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition-colors"
            />
            <button type="submit" className="bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
              Buscar
            </button>
            <button type="button" onClick={() => setSearchOpen(false)} className="text-gray-400 hover:text-gray-200 px-2 text-lg">
              ✕
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
