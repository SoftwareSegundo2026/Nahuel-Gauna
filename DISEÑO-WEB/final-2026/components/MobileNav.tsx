import Link from "next/link";
import type { ReactNode } from "react";

export type MobileNavSection = "catalog" | "upcoming" | "tickets" | "profile";

const items: Array<{
  id: MobileNavSection;
  label: string;
  href: string;
  icon: ReactNode;
}> = [
  {
    id: "catalog",
    label: "Cartelera",
    href: "/",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4" />
      </>
    ),
  },
  {
    id: "upcoming",
    label: "Estrenos",
    href: "/?list=upcoming",
    icon: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
      </>
    ),
  },
  {
    id: "tickets",
    label: "Entradas",
    href: "/tickets",
    icon: (
      <>
        <path d="M4 6a2 2 0 0 0 0 4v4a2 2 0 0 0 0 4h16v-4a2 2 0 0 1 0-4V6H4Z" />
        <path d="M13 6v2m0 3v2m0 3v2" />
      </>
    ),
  },
  {
    id: "profile",
    label: "Perfil",
    href: "/login",
    icon: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 21a7 7 0 0 1 14 0" />
      </>
    ),
  },
];

export function MobileNav({
  active,
  profileHref = "/login",
  upcomingHref = "/?list=upcoming",
}: {
  active: MobileNavSection;
  profileHref?: string;
  upcomingHref?: string;
}) {
  return (
    <nav className="mobile-nav" aria-label="Navegación móvil">
      {items.map((item) => {
        const href =
          item.id === "profile"
            ? profileHref
            : item.id === "upcoming"
              ? upcomingHref
              : item.href;
        return (
          <Link
            aria-current={active === item.id ? "page" : undefined}
            className={active === item.id ? "active" : ""}
            href={href}
            key={item.id}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                focusable="false"
              >
                {item.icon}
              </svg>
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
