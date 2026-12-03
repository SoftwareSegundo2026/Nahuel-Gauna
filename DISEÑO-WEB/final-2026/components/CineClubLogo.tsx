import Link from "next/link";

export function CineClubLogo({ className = "brand" }: { className?: string }) {
  return (
    <Link className={className} href="/" aria-label="CineClub, inicio">
      <span className="cineclub-logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" focusable="false">
          <rect x="3" y="3" width="26" height="26" rx="8" />
          <path d="m13 10 9 6-9 6v-12Z" />
        </svg>
      </span>
      <span>
        Cine<span>Club</span>
      </span>
    </Link>
  );
}
