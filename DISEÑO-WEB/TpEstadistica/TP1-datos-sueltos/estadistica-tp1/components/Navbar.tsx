import Link from "next/link";

export default function Navbar() {
  return (
    <header className="bg-paper border-b border-line">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors uppercase tracking-wide rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
          </svg>
          Home
        </Link>
        <div className="flex flex-col leading-none text-right">
          <span className="text-[0.65rem] uppercase tracking-[0.2em] text-accent font-semibold">
            Estadística · TP1
          </span>
          <span className="font-serif text-base sm:text-lg text-ink">
            Materia: Diseño Web / Alumno: Nahuel Gauna
          </span>
        </div>
      </nav>
    </header>
  );
}
