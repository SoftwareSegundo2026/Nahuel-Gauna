import Link from "next/link";
import { redirect } from "next/navigation";
import { CineClubLogo } from "@/components/CineClubLogo";
import { getSessionUser } from "@/lib/services/session";
import {
  expireHolds,
  getAllReservations,
  listShowtimes,
} from "@/lib/repositories/reservations";
import { LogoutButton } from "@/components/LogoutButton";
import { MobileNav } from "@/components/MobileNav";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/forbidden");
  await expireHolds(new Date());
  const [showtimes, reservations] = await Promise.all([
    listShowtimes(),
    getAllReservations(),
  ]);
  return (
    <main className="site-shell">
      <header className="topbar">
        <CineClubLogo />
        <LogoutButton email={`Admin · ${user.email}`} />
        <Link className="back-link" href="/">
          Ver cartelera
        </Link>
      </header>
      <section className="section">
        <p className="eyebrow">PANEL DE OPERACIONES</p>
        <h1 className="page-title">Ocupación por función</h1>
        <p className="page-intro">Butacas activas y estado de las reservas.</p>
        <div className="admin-grid">
          {showtimes.map((showtime) => {
            const active = reservations.filter(
              (reservation) =>
                reservation.showtime_id === showtime.id &&
                ["held", "confirmed"].includes(reservation.status),
            );
            const occupied = active.flatMap(
              (reservation) => JSON.parse(reservation.seat_ids) as string[],
            );
            return (
              <article className="admin-card" key={showtime.id}>
                <p className="eyebrow">{showtime.auditorium}</p>
                <h2>
                  {new Intl.DateTimeFormat("es-AR", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(showtime.starts_at))}
                </h2>
                <p>
                  <strong>{occupied.length}</strong> butacas ocupadas ·{" "}
                  {active.length} reserva(s) activa(s)
                </p>
                <div className="admin-seats">
                  {occupied.map((seat) => (
                    <span key={seat}>{seat}</span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
        {showtimes.length === 0 && (
          <div className="notice">Aún no hay funciones cargadas.</div>
        )}
      </section>
      <MobileNav active="profile" profileHref="/admin" />
    </main>
  );
}
