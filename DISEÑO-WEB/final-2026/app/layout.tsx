import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CineClub — cine para encontrarnos",
  description: "Cartelera, funciones y entradas de CineClub Bolívar.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
